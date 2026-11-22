const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_uid_001";
const BOB_UID = "bob_uid_002";
const ADMIN_UID = "admin_uid_003";
const ADMIN_EMAIL = "ratuldas1245@gmail.com";

const [emulatorHost, emulatorPortStr] = (
  process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085"
).split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

function pastDate(offsetMs = 5000) {
  return new Date(Date.now() - offsetMs);
}

function futureDate(offsetMs = 60000) {
  return new Date(Date.now() + offsetMs);
}

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

test("Unauthenticated users are denied across all collections", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).get());
  await assertFails(unauthDb.collection("safety_areas").where("publicCatalog", "==", true).get());
  await assertFails(unauthDb.collection("trips").where("userId", "==", ALICE_UID).get());
  await assertFails(unauthDb.collection("sos_events").where("userId", "==", ALICE_UID).get());
  await assertFails(unauthDb.collection("companions").where("publicCatalog", "==", true).get());
  await assertFails(unauthDb.collection("bookings").where("userId", "==", ALICE_UID).get());
  await assertFails(unauthDb.collection("shared_trips").doc("tok_abc123").get());
});

test("Users & DPDP Consent Records: owner CRUD, cross-user isolation, no privilege escalation", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const ts = pastDate(10000);

  // Valid create matching Kotlin payload (no @DocumentId `id` field)
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).set({
      userId: ALICE_UID,
      displayName: "Ananya Sharma",
      city: "Jaipur",
      phoneHash: "a1b2c3d4e5f6",
      emergencyContactName: "Meera Sharma",
      emergencyContactEnc: "AESGCM:v1:encryptedPhonePayload",
      consentVersion: "v1",
      companionActive: false,
      verificationStatus: "unverified",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Owner read succeeds; Bob cannot read or update Alice's profile
  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).get());
  await assertFails(bobDb.collection("users").doc(ALICE_UID).get());
  await assertFails(bobDb.collection("users").doc(ALICE_UID).update({ city: "Mumbai", updatedAt: pastDate(1000) }));

  // Owner partial update succeeds
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).update({
      city: "Bengaluru",
      updatedAt: pastDate(1000),
    })
  );

  // Shadow update / privilege escalation rejected
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      verificationStatus: "verified",
      updatedAt: pastDate(500),
    })
  );
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      createdAt: pastDate(500),
      updatedAt: pastDate(500),
    })
  );

  // DPDP consent_records subcollection
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("consent_records").doc("trip_planning").set({
      userId: ALICE_UID,
      purposeCode: "trip_planning",
      legalBasis: "consent",
      noticeVersion: "v1",
      grantedAt: ts,
    })
  );
  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).collection("consent_records").get());
  await assertFails(bobDb.collection("users").doc(ALICE_UID).collection("consent_records").get());
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("consent_records").doc("trip_planning").update({
      withdrawnAt: pastDate(1000),
    })
  );
  // Audit trail cannot be deleted
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("consent_records").doc("trip_planning").delete()
  );
});

test("Safety Areas & Safety Reports: area existence check, +1 incident increment, owner pre-verify edit, admin verify", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const adminDb = testEnv
    .authenticatedContext(ADMIN_UID, { email: "ratuldas1245@gmail.com", email_verified: true })
    .firestore();
  const spoofedAdminDb = testEnv
    .authenticatedContext("spoof_uid", { email: "ratuldas1245@gmail.com", email_verified: false })
    .firestore();
  const ts = pastDate(10000);

  // Non-admin users cannot poison the safety_areas catalog
  await assertFails(
    aliceDb.collection("safety_areas").doc("jaipur_c_scheme").set({
      city: "Jaipur",
      areaName: "C-Scheme & MI Road",
      geohash: "tsj5e3",
      latitude: 26.9124,
      longitude: 75.7873,
      safetyScore: 84,
      incidentCount30d: 3,
      safeHavens: ["SMS Hospital", "MI Road Metro"],
      publicCatalog: true,
      lastUpdated: ts,
    })
  );

  // Admin creates verified safety_areas catalog entry
  await assertSucceeds(
    adminDb.collection("safety_areas").doc("jaipur_c_scheme").set({
      city: "Jaipur",
      areaName: "C-Scheme & MI Road",
      geohash: "tsj5e3",
      latitude: 26.9124,
      longitude: 75.7873,
      safetyScore: 84,
      incidentCount30d: 3,
      safeHavens: ["SMS Hospital", "MI Road Metro"],
      publicCatalog: true,
      lastUpdated: ts,
    })
  );

  // Query alignment test
  await assertSucceeds(aliceDb.collection("safety_areas").where("publicCatalog", "==", true).get());
  await assertFails(aliceDb.collection("safety_areas").get());

  // Increment incidentCount30d by +1 succeeds; tampering safetyScore fails for non-admin
  await assertSucceeds(
    aliceDb.collection("safety_areas").doc("jaipur_c_scheme").update({
      incidentCount30d: 4,
      lastUpdated: pastDate(1000),
    })
  );
  await assertFails(
    aliceDb.collection("safety_areas").doc("jaipur_c_scheme").update({
      safetyScore: 100,
      lastUpdated: pastDate(500),
    })
  );

  // Report creation requires existing areaId and verified == false
  await assertFails(
    aliceDb.collection("safety_reports").doc("rep_bad_area").set({
      userId: ALICE_UID,
      areaId: "nonexistent_area",
      areaName: "Nowhere",
      city: "Jaipur",
      reportType: "poor_lighting",
      severity: 3,
      descriptionEnc: "AESGCM:enc",
      latitude: 26.91,
      longitude: 75.78,
      verified: false,
      anonymized: true,
      publicFeed: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  await assertSucceeds(
    aliceDb.collection("safety_reports").doc("rep_001").set({
      userId: ALICE_UID,
      areaId: "jaipur_c_scheme",
      areaName: "C-Scheme & MI Road",
      city: "Jaipur",
      reportType: "poor_lighting",
      severity: 3,
      descriptionEnc: "AESGCM:v1:encryptedReport",
      aiClassification: "Moderate infrastructure concern",
      latitude: 26.9124,
      longitude: 75.7873,
      verified: false,
      anonymized: true,
      publicFeed: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Future timestamp rejected
  await assertFails(
    aliceDb.collection("safety_reports").doc("rep_future").set({
      userId: ALICE_UID,
      areaId: "jaipur_c_scheme",
      areaName: "C-Scheme & MI Road",
      city: "Jaipur",
      reportType: "scam",
      severity: 2,
      descriptionEnc: "AESGCM:v1:future",
      latitude: 26.9124,
      longitude: 75.7873,
      verified: false,
      anonymized: true,
      publicFeed: true,
      createdAt: futureDate(),
      updatedAt: futureDate(),
    })
  );

  // Alice cannot self-verify; Spoofed unverified admin email cannot verify; Verified admin CAN verify
  await assertFails(aliceDb.collection("safety_reports").doc("rep_001").update({ verified: true, updatedAt: pastDate(1000) }));
  await assertFails(spoofedAdminDb.collection("safety_reports").doc("rep_001").update({ verified: true, updatedAt: pastDate(1000) }));
  await assertSucceeds(adminDb.collection("safety_reports").doc("rep_001").update({ verified: true, updatedAt: pastDate(1000) }));

  // Once verified, owner cannot edit report anymore
  await assertFails(aliceDb.collection("safety_reports").doc("rep_001").update({ severity: 1, updatedAt: pastDate(500) }));
  await assertSucceeds(bobDb.collection("safety_reports").where("publicFeed", "==", true).get());
});

test("Trips, Shared Trips, Companions, Bookings, SOS, Subscriptions & Grievances enforce ownership and terminal state locking", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const adminDb = testEnv
    .authenticatedContext(ADMIN_UID, { email: "ratuldas1245@gmail.com", email_verified: true })
    .firestore();
  const ts = pastDate(10000);

  // Trip lifecycle + terminal state lock
  await assertSucceeds(
    aliceDb.collection("trips").doc("trip_001").set({
      userId: ALICE_UID,
      title: "Solo Jaipur Heritage Weekend",
      city: "Jaipur",
      startDate: "2026-12-01",
      endDate: "2026-12-04",
      status: "planned",
      checkinIntervalHours: 4,
      emergencyContactName: "Meera Sharma",
      emergencyContactEnc: "AESGCM:v1:phone",
      shareToken: "sh_token_998877",
      escalationLog: [],
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(aliceDb.collection("trips").where("userId", "==", ALICE_UID).get());
  await assertFails(aliceDb.collection("trips").get());
  await assertFails(bobDb.collection("trips").doc("trip_001").get());

  await assertSucceeds(
    aliceDb.collection("trips").doc("trip_001").update({
      status: "completed",
      lastCheckInAt: pastDate(2000),
      updatedAt: pastDate(1000),
    })
  );
  // Terminal state lock prevents further regular-user edits once completed
  await assertFails(
    aliceDb.collection("trips").doc("trip_001").update({
      title: "Edited after complete",
      updatedAt: pastDate(500),
    })
  );

  // Shared trip read-only get by token (no list scraping)
  await assertSucceeds(
    aliceDb.collection("shared_trips").doc("sh_token_998877").set({
      userId: ALICE_UID,
      tripId: "trip_001",
      travelerName: "Ananya Sharma",
      title: "Solo Jaipur Heritage Weekend",
      city: "Jaipur",
      startDate: "2026-12-01",
      endDate: "2026-12-04",
      status: "active",
      updatedAt: ts,
    })
  );
  await assertSucceeds(bobDb.collection("shared_trips").doc("sh_token_998877").get());
  await assertFails(bobDb.collection("shared_trips").get());

  // Companion creation & admin approval
  await assertSucceeds(
    bobDb.collection("companions").doc("comp_001").set({
      userId: BOB_UID,
      displayName: "Kavya Nair",
      city: "Jaipur",
      bio: "Licensed heritage guide and solo women travel companion in Jaipur.",
      languages: ["English", "Hindi"],
      specialties: ["Heritage Walks", "Airport Pickup"],
      verificationStatus: "pending",
      hourlyRateInr: 650,
      avgRating: 4.9,
      vouchCount: 18,
      publicCatalog: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(bobDb.collection("companions").doc("comp_001").update({ verificationStatus: "verified", updatedAt: pastDate(1000) }));
  await assertSucceeds(adminDb.collection("companions").doc("comp_001").update({ verificationStatus: "verified", updatedAt: pastDate(1000) }));

  // Booking creation & ownership
  await assertSucceeds(
    aliceDb.collection("bookings").doc("book_001").set({
      tripId: "trip_001",
      tripTitle: "Solo Jaipur Heritage Weekend",
      companionId: "comp_001",
      companionName: "Kavya Nair",
      userId: ALICE_UID,
      bookingDate: "2026-12-02",
      durationHours: 4,
      notes: "Morning pickup from hotel",
      amountInr: 2600,
      platformFeeInr: 199,
      razorpayOrderId: "rzp_order_123",
      paymentLinkUrl: "https://rzp.io/i/safeher_demo",
      status: "pending",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(aliceDb.collection("bookings").where("userId", "==", ALICE_UID).get());
  await assertFails(bobDb.collection("bookings").doc("book_001").get());

  // SOS event creation, cancellation, and admin resolution
  await assertSucceeds(
    aliceDb.collection("sos_events").doc("sos_001").set({
      userId: ALICE_UID,
      userName: "Ananya Sharma",
      latitude: 26.9124,
      longitude: 75.7873,
      locationLabel: "C-Scheme, Jaipur",
      status: "open",
      escalationLog: ["SOS triggered via 3s hold"],
      triggeredAt: ts,
    })
  );
  await assertFails(bobDb.collection("sos_events").doc("sos_001").get());
  await assertSucceeds(adminDb.collection("sos_events").doc("sos_001").get());
  await assertSucceeds(
    aliceDb.collection("sos_events").doc("sos_001").update({
      status: "cancelled",
      escalationLog: ["SOS triggered via 3s hold", "Cancelled by traveler within 10s"],
      resolvedAt: pastDate(1000),
    })
  );

  // Subscription & Grievance ticket
  await assertSucceeds(
    aliceDb.collection("subscriptions").doc(ALICE_UID).set({
      userId: ALICE_UID,
      plan: "safeher_plus",
      razorpaySubscriptionId: "sub_rzp_001",
      status: "active",
      monthlyAmountInr: 299,
      currentPeriodEnd: "2026-12-20",
      updatedAt: ts,
    })
  );
  await assertFails(bobDb.collection("subscriptions").doc(ALICE_UID).get());

  await assertSucceeds(
    aliceDb.collection("grievance_tickets").doc("grv_001").set({
      userId: ALICE_UID,
      subject: "Data export inquiry",
      details: "Please confirm anonymization timeline for older safety reports.",
      status: "open",
      createdAt: ts,
    })
  );
  await assertFails(bobDb.collection("grievance_tickets").doc("grv_001").get());
});

test("Community Rooms & Messages: open browse, verified-only posting, interest tags, anti-spoofing & UGC flag moderation", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const phoneVerifiedBobDb = testEnv
    .authenticatedContext(BOB_UID, { phone_number: "+919876543210" })
    .firestore();
  const adminDb = testEnv
    .authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true })
    .firestore();
  const ts = pastDate(10000);

  // Create Alice's initial unverified user profile
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).set({
      userId: ALICE_UID,
      displayName: "Ananya Sharma",
      city: "Jaipur",
      phoneHash: "sha256_alice",
      emergencyContactName: "Meera Sharma",
      emergencyContactEnc: "enc_v1_alice",
      consentVersion: "v1",
      companionActive: false,
      verificationStatus: "unverified",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Unauthenticated access denied
  await assertFails(unauthDb.collection("community_rooms").where("publicCommunity", "==", true).get());
  await assertFails(unauthDb.collection("community_messages").where("publicCommunity", "==", true).get());

  // Unverified user CANNOT create a community circle
  await assertFails(
    aliceDb.collection("community_rooms").doc("unverified_room").set({
      name: "Unverified Circle",
      city: "Jaipur",
      description: "Attempt by unverified account to create circle.",
      topicTag: "night_commute",
      createdByUid: ALICE_UID,
      createdByName: "Ananya Sharma",
      memberCount: 1,
      publicCommunity: true,
      lastMessagePreview: "Hello",
      lastMessageAt: ts,
      createdAt: ts,
    })
  );

  // Unverified user CAN request verification (unverified -> pending), but CANNOT self-promote to verified
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      verificationStatus: "verified",
      updatedAt: pastDate(5000),
    })
  );
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).update({
      verificationStatus: "pending",
      updatedAt: pastDate(5000),
    })
  );

  // Phone-verified user CAN create an interest-based circle (night_commute)
  await assertSucceeds(
    phoneVerifiedBobDb.collection("community_rooms").doc("night_commute_sisters").set({
      name: "Night Shift & Late Commute",
      city: "Jaipur",
      description: "Trusted women travelers sharing late-shift cab updates and well-lit transit routes.",
      topicTag: "night_commute",
      createdByUid: BOB_UID,
      createdByName: "Priya Verma",
      memberCount: 1,
      publicCommunity: true,
      lastMessagePreview: "Welcome to Night Shift & Late Commute!",
      lastMessageAt: ts,
      createdAt: ts,
    })
  );

  // Pending / unverified user CAN browse rooms & messages (instant open drop-in read), query alignment enforced
  await assertSucceeds(aliceDb.collection("community_rooms").where("publicCommunity", "==", true).get());
  await assertFails(aliceDb.collection("community_rooms").get());
  await assertSucceeds(
    aliceDb.collection("community_messages").where("publicCommunity", "==", true).where("roomId", "==", "night_commute_sisters").get()
  );

  // Pending / unverified user CANNOT post messages yet
  await assertFails(
    aliceDb.collection("community_messages").doc("msg_unverified").set({
      roomId: "night_commute_sisters",
      senderUid: ALICE_UID,
      senderName: "Ananya Sharma",
      senderCity: "Jaipur",
      senderTrusted: false,
      messageType: "text",
      text: "Trying to post before verification",
      flaggedCount: 0,
      publicCommunity: true,
      createdAt: ts,
    })
  );

  // Admin approves Alice -> verificationStatus = verified
  await assertSucceeds(
    adminDb.collection("users").doc(ALICE_UID).update({
      verificationStatus: "verified",
      updatedAt: pastDate(3000),
    })
  );

  // Posting message to nonexistent room still rejected even for verified user
  await assertFails(
    aliceDb.collection("community_messages").doc("msg_orphan").set({
      roomId: "nonexistent_circle",
      senderUid: ALICE_UID,
      senderName: "Ananya Sharma",
      senderCity: "Jaipur",
      senderTrusted: true,
      messageType: "text",
      text: "Hello?",
      flaggedCount: 0,
      publicCommunity: true,
      createdAt: ts,
    })
  );

  // Spoofed senderUid rejected even for verified user
  await assertFails(
    aliceDb.collection("community_messages").doc("msg_spoof").set({
      roomId: "night_commute_sisters",
      senderUid: BOB_UID,
      senderName: "Priya",
      senderCity: "Jaipur",
      senderTrusted: true,
      messageType: "text",
      text: "Impersonated message",
      flaggedCount: 0,
      publicCommunity: true,
      createdAt: ts,
    })
  );

  // Now verified Alice CAN create an interest circle (stays_hostels) & post messages!
  await assertSucceeds(
    aliceDb.collection("community_rooms").doc("stays_hostels_india").set({
      name: "Verified Women Hostels & Stays",
      city: "All India",
      description: "Peer-vetted women-only hostels, PGs, and homestays across India.",
      topicTag: "stays_hostels",
      createdByUid: ALICE_UID,
      createdByName: "Ananya Sharma",
      memberCount: 1,
      publicCommunity: true,
      lastMessagePreview: "Share your favorite safe stays!",
      lastMessageAt: ts,
      createdAt: ts,
    })
  );

  await assertSucceeds(
    aliceDb.collection("community_messages").doc("msg_001").set({
      roomId: "night_commute_sisters",
      senderUid: ALICE_UID,
      senderName: "Ananya Sharma",
      senderCity: "Jaipur",
      senderTrusted: true,
      messageType: "safety_checkin",
      text: "Just reached C-Scheme safely! Metro area is bright and crowded tonight.",
      flaggedCount: 0,
      publicCommunity: true,
      createdAt: ts,
    })
  );

  // Verified user updating room lastMessagePreview succeeds
  await assertSucceeds(
    aliceDb.collection("community_rooms").doc("night_commute_sisters").update({
      lastMessagePreview: "Ananya Sharma: Just reached C-Scheme safely!",
      lastMessageAt: pastDate(1000),
    })
  );

  // Another member can increment UGC flaggedCount by +1, but CANNOT alter message text
  await assertSucceeds(
    phoneVerifiedBobDb.collection("community_messages").doc("msg_001").update({ flaggedCount: 1 })
  );
  await assertFails(
    phoneVerifiedBobDb.collection("community_messages").doc("msg_001").update({ text: "Tampered text" })
  );

  // Author can delete own message; non-author cannot
  await assertFails(phoneVerifiedBobDb.collection("community_messages").doc("msg_001").delete());
  await assertSucceeds(aliceDb.collection("community_messages").doc("msg_001").delete());
});

test("Private E2EE 1-on-1 Messaging: verified public keys, strict participant isolation, anti-spoofing & immutability", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  const unverifiedEveDb = testEnv.authenticatedContext("eve_unverified_004").firestore();
  const verifiedEveDb = testEnv
    .authenticatedContext("eve_verified_005", { phone_number: "+919900011223" })
    .firestore();
  const aliceDb = testEnv
    .authenticatedContext(ALICE_UID, { phone_number: "+919876500001" })
    .firestore();
  const bobDb = testEnv
    .authenticatedContext(BOB_UID, { phone_number: "+919876500002" })
    .firestore();
  const ts = pastDate(8000);
  const samplePubA = "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE111111111111111111111111111111111111111111111111111111111111111111111111111111111111==";
  const samplePubB = "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE222222222222222222222222222222222222222222222222222222222222222222222222222222222222==";
  const threadId = `dm_${ALICE_UID}_${BOB_UID}`;

  // Unauthenticated denied across E2EE collections
  await assertFails(unauthDb.collection("public_keys").where("publicDirectory", "==", true).get());
  await assertFails(unauthDb.collection("direct_threads").doc(threadId).get());

  // Unverified user CANNOT publish public key or create thread
  await assertFails(
    unverifiedEveDb.collection("public_keys").doc("eve_unverified_004").set({
      userId: "eve_unverified_004",
      displayName: "Eve",
      city: "Jaipur",
      publicKeyX509: samplePubA,
      keyFingerprint: "A1B2-C3D4-E5F6-0001",
      publicDirectory: true,
      updatedAt: ts,
    })
  );

  // Verified Alice & Bob publish their X.509 public keys
  await assertSucceeds(
    aliceDb.collection("public_keys").doc(ALICE_UID).set({
      userId: ALICE_UID,
      displayName: "Ananya Sharma",
      city: "Jaipur",
      publicKeyX509: samplePubA,
      keyFingerprint: "A1B2-C3D4-E5F6-0001",
      publicDirectory: true,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    bobDb.collection("public_keys").doc(BOB_UID).set({
      userId: BOB_UID,
      displayName: "Priya Verma",
      city: "Jaipur",
      publicKeyX509: samplePubB,
      keyFingerprint: "B2C3-D4E5-F607-0002",
      publicDirectory: true,
      updatedAt: ts,
    })
  );

  // Alice cannot overwrite Bob's public key
  await assertFails(
    aliceDb.collection("public_keys").doc(BOB_UID).set({
      userId: BOB_UID,
      displayName: "Spoofed",
      city: "Jaipur",
      publicKeyX509: samplePubA,
      keyFingerprint: "SPOOF-0001",
      publicDirectory: true,
      updatedAt: ts,
    })
  );

  // Verified Alice creates 1-on-1 E2EE thread with Bob
  await assertSucceeds(
    aliceDb.collection("direct_threads").doc(threadId).set({
      participantUids: [ALICE_UID, BOB_UID],
      participantNames: { [ALICE_UID]: "Ananya Sharma", [BOB_UID]: "Priya Verma" },
      participantCities: { [ALICE_UID]: "Jaipur", [BOB_UID]: "Jaipur" },
      participantPublicKeys: { [ALICE_UID]: samplePubA, [BOB_UID]: samplePubB },
      lastCiphertext: "",
      lastIv: "",
      lastSenderUid: "",
      lastMessageAt: ts,
      createdAt: ts,
    })
  );

  // Alice sends AES-256-GCM encrypted message & updates thread preview ciphertext
  await assertSucceeds(
    aliceDb.collection("direct_threads").doc(threadId).collection("messages").doc("dm_msg_1").set({
      threadId,
      participantUids: [ALICE_UID, BOB_UID],
      senderUid: ALICE_UID,
      senderName: "Ananya Sharma",
      ciphertext: "YWVzMjU2Z2NtX2NpcGhlcnRleHRfcGF5bG9hZF8x",
      iv: "MTJieXRlaXYxMjM0",
      keyVersion: 1,
      createdAt: ts,
    })
  );
  await assertSucceeds(
    aliceDb.collection("direct_threads").doc(threadId).update({
      lastCiphertext: "YWVzMjU2Z2NtX2NpcGhlcnRleHRfcGF5bG9hZF8x",
      lastIv: "MTJieXRlaXYxMjM0",
      lastSenderUid: ALICE_UID,
      lastMessageAt: pastDate(1000),
    })
  );

  // Bob (participant) CAN list his threads & read messages in thread
  await assertSucceeds(bobDb.collection("direct_threads").where("participantUids", "array-contains", BOB_UID).get());
  await assertSucceeds(
    bobDb.collection("direct_threads").doc(threadId).collection("messages").where("participantUids", "array-contains", BOB_UID).get()
  );

  // Third-party verified user Eve CANNOT read Alice-Bob thread or messages, and CANNOT inject messages
  await assertFails(verifiedEveDb.collection("direct_threads").doc(threadId).get());
  await assertFails(
    verifiedEveDb.collection("direct_threads").doc(threadId).collection("messages").doc("dm_msg_1").get()
  );
  await assertFails(
    verifiedEveDb.collection("direct_threads").doc(threadId).collection("messages").get()
  );
  await assertFails(
    verifiedEveDb.collection("direct_threads").doc(threadId).collection("messages").where("participantUids", "array-contains", ALICE_UID).get()
  );
  const eveOwnSnap = await assertSucceeds(
    verifiedEveDb.collection("direct_threads").doc(threadId).collection("messages").where("participantUids", "array-contains", "eve_verified_005").get()
  );
  if (!eveOwnSnap.empty) {
    throw new Error("Expected 0 messages returned to non-participant Eve");
  }
  await assertFails(
    verifiedEveDb.collection("direct_threads").doc(threadId).collection("messages").doc("dm_inject").set({
      threadId,
      participantUids: [ALICE_UID, BOB_UID],
      senderUid: "eve_verified_005",
      senderName: "Eve",
      ciphertext: "aW5qZWN0ZWQ=",
      iv: "MTJieXRlaXYxMjM0",
      keyVersion: 1,
      createdAt: ts,
    })
  );

  // Encrypted messages are immutable (no update allowed) & only sender can delete
  await assertFails(
    aliceDb.collection("direct_threads").doc(threadId).collection("messages").doc("dm_msg_1").update({
      ciphertext: "dGFtcGVyZWQ=",
    })
  );
  await assertFails(
    bobDb.collection("direct_threads").doc(threadId).collection("messages").doc("dm_msg_1").delete()
  );
  await assertSucceeds(
    aliceDb.collection("direct_threads").doc(threadId).collection("messages").doc("dm_msg_1").delete()
  );
});

test("Safe Home Route: owner homeAddress save & opt-in /area_presence coarse grid rules", async () => {
  const ts = pastDate(5000);
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  const aliceDb = testEnv.authenticatedContext(ALICE_UID, { email: "ananya@example.com" }).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID, { email: "meera@example.com" }).firestore();

  // Seed Alice's profile
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).set({
      userId: ALICE_UID,
      displayName: "Ananya Sharma",
      city: "Jaipur",
      phoneHash: "a1b2c3d4e5f6",
      emergencyContactName: "Meera Sharma",
      emergencyContactEnc: "AESGCM:v1:encryptedPhonePayload",
      consentVersion: "v1",
      companionActive: false,
      verificationStatus: "unverified",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Unauthenticated users cannot read /area_presence
  await assertFails(unauthDb.collection("area_presence").where("active", "==", true).get());

  // Owner can save Home destination coordinates & address on /users/{uid}
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).update({
      homeAddress: "C-Scheme, Jaipur",
      homeLat: 26.9124,
      homeLng: 75.7873,
      updatedAt: pastDate(2000),
    })
  );

  // Out-of-bounds latitude fails validation
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      homeLat: 120.5,
      updatedAt: pastDate(1000),
    })
  );

  // Alice can opt in to coarse ~500m area presence
  await assertSucceeds(
    aliceDb.collection("area_presence").doc(ALICE_UID).set({
      userId: ALICE_UID,
      city: "Jaipur",
      gridLat: 26.910,
      gridLng: 75.785,
      presenceMode: "family_group",
      active: true,
      updatedAt: ts,
    })
  );

  // Bob cannot overwrite Alice's presence or forge another user's UID
  await assertFails(
    bobDb.collection("area_presence").doc(ALICE_UID).set({
      userId: ALICE_UID,
      city: "Jaipur",
      gridLat: 26.915,
      gridLng: 75.790,
      presenceMode: "woman_traveler",
      active: true,
      updatedAt: ts,
    })
  );

  // Signed-in Bob can list active presence pulses (active == true)
  await assertSucceeds(
    bobDb.collection("area_presence").where("active", "==", true).get()
  );

  // Owner can update & disable/delete her own presence pulse
  await assertSucceeds(
    aliceDb.collection("area_presence").doc(ALICE_UID).update({
      userId: ALICE_UID,
      city: "Jaipur",
      gridLat: 26.910,
      gridLng: 75.785,
      presenceMode: "woman_traveler",
      active: false,
      updatedAt: pastDate(1000),
    })
  );
  await assertFails(bobDb.collection("area_presence").doc(ALICE_UID).delete());
  await assertSucceeds(aliceDb.collection("area_presence").doc(ALICE_UID).delete());
});

test("Vetted Companion Connections: participant isolation, relational companion check, accept/decline transitions & cancel", async () => {
  const ts = pastDate(8000);
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const eveDb = testEnv.authenticatedContext("eve_outsider_009").firestore();
  const adminDb = testEnv
    .authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true })
    .firestore();

  // Seed a verified companion owned by Bob
  await assertSucceeds(
    adminDb.collection("companions").doc("comp_vetted_bob").set({
      userId: BOB_UID,
      displayName: "Meera Krishnan",
      city: "Bengaluru",
      bio: "Verified solo travel companion and evening transit guide in Indiranagar.",
      languages: ["English", "Kannada", "Hindi"],
      specialties: ["Evening Commute", "Cafe Guide"],
      verificationStatus: "verified",
      hourlyRateInr: 700,
      avgRating: 4.9,
      vouchCount: 24,
      idVerified: true,
      backgroundChecked: true,
      phoneVerified: true,
      publicCatalog: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Unauthenticated cannot read or write companion_connections
  await assertFails(
    unauthDb.collection("companion_connections").where("participantUids", "array-contains", ALICE_UID).get()
  );

  const connId = `conn_${ALICE_UID}_comp_vetted_bob`;

  // Reject nonexistent companionId & spoofed companionUserId
  await assertFails(
    aliceDb.collection("companion_connections").doc("conn_bad_comp").set({
      requesterUid: ALICE_UID,
      requesterName: "Ananya Sharma",
      companionId: "does_not_exist",
      companionUserId: BOB_UID,
      companionName: "Meera Krishnan",
      companionCity: "Bengaluru",
      participantUids: [ALICE_UID, BOB_UID],
      note: "Hello!",
      status: "pending",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    aliceDb.collection("companion_connections").doc("conn_spoof_uid").set({
      requesterUid: ALICE_UID,
      requesterName: "Ananya Sharma",
      companionId: "comp_vetted_bob",
      companionUserId: "eve_outsider_009",
      companionName: "Meera Krishnan",
      companionCity: "Bengaluru",
      participantUids: [ALICE_UID, "eve_outsider_009"],
      note: "Hello!",
      status: "pending",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Reject note exceeding 240 chars or pre-accepted status on create
  await assertFails(
    aliceDb.collection("companion_connections").doc("conn_long_note").set({
      requesterUid: ALICE_UID,
      requesterName: "Ananya Sharma",
      companionId: "comp_vetted_bob",
      companionUserId: BOB_UID,
      companionName: "Meera Krishnan",
      companionCity: "Bengaluru",
      participantUids: [ALICE_UID, BOB_UID],
      note: "x".repeat(241),
      status: "pending",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    aliceDb.collection("companion_connections").doc("conn_pre_accepted").set({
      requesterUid: ALICE_UID,
      requesterName: "Ananya Sharma",
      companionId: "comp_vetted_bob",
      companionUserId: BOB_UID,
      companionName: "Meera Krishnan",
      companionCity: "Bengaluru",
      participantUids: [ALICE_UID, BOB_UID],
      note: "Trying to self-accept",
      status: "accepted",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Valid create by Alice
  await assertSucceeds(
    aliceDb.collection("companion_connections").doc(connId).set({
      requesterUid: ALICE_UID,
      requesterName: "Ananya Sharma",
      companionId: "comp_vetted_bob",
      companionUserId: BOB_UID,
      companionName: "Meera Krishnan",
      companionCity: "Bengaluru",
      participantUids: [ALICE_UID, BOB_UID],
      note: "Arriving in Bengaluru this Friday evening — would love to connect!",
      status: "pending",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Bidirectional filtered queries succeed for both Alice & Bob; unfiltered & outsider queries fail
  await assertSucceeds(
    aliceDb.collection("companion_connections").where("participantUids", "array-contains", ALICE_UID).get()
  );
  await assertSucceeds(
    bobDb.collection("companion_connections").where("participantUids", "array-contains", BOB_UID).get()
  );
  await assertFails(aliceDb.collection("companion_connections").get());
  await assertFails(eveDb.collection("companion_connections").doc(connId).get());

  // Requester Alice CANNOT accept her own request; outsider Eve CANNOT accept
  await assertFails(
    aliceDb.collection("companion_connections").doc(connId).update({
      status: "accepted",
      updatedAt: pastDate(2000),
    })
  );
  await assertFails(
    eveDb.collection("companion_connections").doc(connId).update({
      status: "accepted",
      updatedAt: pastDate(2000),
    })
  );

  // Companion Bob CAN accept the pending request
  await assertSucceeds(
    bobDb.collection("companion_connections").doc(connId).update({
      status: "accepted",
      updatedAt: pastDate(2000),
    })
  );

  // Terminal state lock: once accepted, neither Bob nor Alice can mutate or delete it
  await assertFails(
    bobDb.collection("companion_connections").doc(connId).update({
      status: "declined",
      updatedAt: pastDate(1000),
    })
  );
  await assertFails(aliceDb.collection("companion_connections").doc(connId).delete());

  // Separate pending request can be cancelled (deleted) by requester Alice, but not by Bob
  const cancelConnId = `conn_${ALICE_UID}_cancel_test`;
  await assertSucceeds(
    aliceDb.collection("companion_connections").doc(cancelConnId).set({
      requesterUid: ALICE_UID,
      requesterName: "Ananya Sharma",
      companionId: "comp_vetted_bob",
      companionUserId: BOB_UID,
      companionName: "Meera Krishnan",
      companionCity: "Bengaluru",
      participantUids: [ALICE_UID, BOB_UID],
      note: "",
      status: "pending",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(bobDb.collection("companion_connections").doc(cancelConnId).delete());
  await assertSucceeds(aliceDb.collection("companion_connections").doc(cancelConnId).delete());
});

