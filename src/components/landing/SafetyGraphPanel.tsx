"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const REGION_SERIES = [
  { name: "West", score: 9.0, states: 3, color: "#D97706", note: "Mumbai, Pune, Ahmedabad, Panaji" },
  { name: "South", score: 8.9, states: 5, color: "#15803D", note: "Kochi, Bengaluru, Chennai, Hyderabad" },
  { name: "Union Territories", score: 8.8, states: 8, color: "#0E4D52", note: "Delhi NCR, Chandigarh, Puducherry" },
  { name: "North-East", score: 8.7, states: 6, color: "#7C2D56", note: "Gangtok, Shillong, Guwahati" },
  { name: "North", score: 8.6, states: 8, color: "#2B4C8C", note: "Jaipur, Shimla, Rishikesh, Amritsar" },
  { name: "East", score: 8.4, states: 4, color: "#0F6D72", note: "Kolkata, Bhubaneswar, Patna, Ranchi" },
  { name: "Central", score: 8.3, states: 2, color: "#B8332A", note: "Bhopal, Indore, Raipur" },
];

interface GraphNode {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  fill: string;
  href: string;
  detail: string;
}

const FLOW_NODES: GraphNode[] = [
  { id: "dossier", label: "State Dossier", sub: "36 Hubs", x: 74, y: 66, fill: "#0E4D52", href: "/destinations", detail: "Verify lighting, transit reliability & local police desks before arrival." },
  { id: "map", label: "Live Clear Map", sub: "2–25 km", x: 230, y: 66, fill: "#0F6D72", href: "/explore", detail: "Inspect houses, traffic flow & nearest emergency desks on Google Maps." },
  { id: "checkin", label: "Active Check-In", sub: "1-Tap Safe", x: 386, y: 66, fill: "#15803D", href: "/check-ins", detail: "Schedule arrival timers with automatic 30-minute grace escalation." },
  { id: "sos", label: "112 & Circle", sub: "ERSS SOS", x: 386, y: 184, fill: "#B8332A", href: "/emergency", detail: "Trigger offline GPS SMS, 112 dialer, or trusted circle alerts." },
  { id: "transit", label: "Night Transit", sub: "Coach 01", x: 74, y: 184, fill: "#2B4C8C", href: "/transit-safety", detail: "Locate women-only metro coaches & traffic-police taxi booths." },
  { id: "legal", label: "Zero FIR", sub: "BNSS 173", x: 230, y: 184, fill: "#7C2D56", href: "/legal-rights", detail: "Invoke statutory Zero FIR filing rights at any station nationwide." },
];

const FLOW_EDGES: Array<[string, string]> = [
  ["dossier", "map"],
  ["map", "checkin"],
  ["checkin", "sos"],
  ["dossier", "transit"],
  ["transit", "map"],
  ["map", "legal"],
  ["legal", "sos"],
];

export function SafetyGraphPanel() {
  const [selectedRegion, setSelectedRegion] = useState(0);
  const [activeNodeId, setActiveNodeId] = useState<string>("map");

  const activeRegion = REGION_SERIES[selectedRegion];
  const activeNode = FLOW_NODES.find((n) => n.id === activeNodeId) || FLOW_NODES[1];

  return (
    <section className="py-16 sm:py-20 max-w-[1200px] mx-auto px-4 sm:px-8">
      <div className="mb-8">
        <span className="inline-block font-mono text-[12px] font-medium text-[#0E4D52] bg-[#E6F4F4] border border-[#0F6D72]/25 px-2.5 py-1 rounded-[6px] mb-2">
          Visual intelligence
        </span>
        <h2 className="font-display text-[28px] sm:text-[36px] font-normal leading-[1.12] tracking-[-0.02em] text-[#09363A]">
          Regional safety index &amp; workflow knowledge graph
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Regional Bar Graph */}
        <div className="lg:col-span-6 rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] p-5 sm:p-6 shadow-[0_4px_16px_rgba(14,77,82,0.05)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-[16px] font-semibold text-[#1F1B16]">
                  Pan-India regional safety index
                </h3>
                <p className="text-[12.5px] text-[#5E554A]">
                  Weighted average across lighting, solo mobility &amp; desk coverage (out of 10)
                </p>
              </div>
              <span className="font-mono text-[12px] font-semibold text-[#0E4D52] bg-[#E6F4F4] px-2.5 py-1 rounded-[6px] tabular-nums shrink-0">
                {activeRegion.score.toFixed(1)}/10
              </span>
            </div>

            <div className="space-y-2.5">
              {REGION_SERIES.map((item, idx) => {
                const isSelected = idx === selectedRegion;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onMouseEnter={() => setSelectedRegion(idx)}
                    onClick={() => setSelectedRegion(idx)}
                    className={`w-full text-left p-2 rounded-[8px] transition-[background-color] duration-150 cursor-pointer ${
                      isSelected ? "bg-[#FAF7F2]" : "hover:bg-[#FAF7F2]/70"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[12.5px] mb-1">
                      <span className="font-medium text-[#1F1B16]">
                        {item.name}{" "}
                        <span className="text-[11.5px] font-normal text-[#6E655A]">
                          ({item.states} {item.states === 1 ? "hub" : "hubs"})
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-[#1F1B16] tabular-nums">
                        {item.score.toFixed(1)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[rgba(31,27,22,0.08)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          width: `${item.score * 10}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[rgba(31,27,22,0.08)] flex items-center justify-between gap-2 text-[12.5px] text-[#5E554A]">
            <span className="truncate">
              <strong className="font-medium text-[#1F1B16]">{activeRegion.name}:</strong>{" "}
              {activeRegion.note}
            </span>
            <Link
              href="/destinations"
              className="font-medium text-[#0E4D52] hover:text-[#B8332A] inline-flex items-center gap-1 shrink-0"
            >
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
            </Link>
          </div>
        </div>

        {/* Right: Interactive Safety Knowledge Graph */}
        <div className="lg:col-span-6 rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#2B4C8C] p-5 sm:p-6 shadow-[0_4px_16px_rgba(14,77,82,0.05)] flex flex-col justify-between">
          <div>
            <div className="mb-3">
              <h3 className="text-[16px] font-semibold text-[#1F1B16]">
                Safety workflow graph
              </h3>
              <p className="text-[12.5px] text-[#5E554A]">
                Select any node to trace connected protection layers across HerRoute
              </p>
            </div>

            <div className="rounded-[12px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)] p-2 sm:p-3 overflow-hidden">
              <svg
                viewBox="0 0 460 250"
                className="w-full h-auto select-none"
                role="img"
                aria-label="HerRoute safety workflow knowledge graph"
              >
                {FLOW_EDGES.map(([fromId, toId]) => {
                  const from = FLOW_NODES.find((n) => n.id === fromId)!;
                  const to = FLOW_NODES.find((n) => n.id === toId)!;
                  const isHighlighted = fromId === activeNodeId || toId === activeNodeId;
                  return (
                    <line
                      key={`${fromId}-${toId}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={isHighlighted ? "#0E4D52" : "#CFC6B6"}
                      strokeWidth={isHighlighted ? 2.5 : 1.5}
                      strokeDasharray={isHighlighted ? undefined : "4 3"}
                    />
                  );
                })}

                {FLOW_NODES.map((node) => {
                  const isActive = node.id === activeNodeId;
                  return (
                    <g
                      key={node.id}
                      onClick={() => setActiveNodeId(node.id)}
                      onMouseEnter={() => setActiveNodeId(node.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={node.x - 58}
                        y={node.y - 26}
                        width={116}
                        height={52}
                        rx={10}
                        fill={isActive ? node.fill : "#FFFFFF"}
                        stroke={node.fill}
                        strokeWidth={isActive ? 2.5 : 1.5}
                      />
                      <text
                        x={node.x}
                        y={node.y - 3}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="600"
                        fill={isActive ? "#FFFFFF" : "#1F1B16"}
                      >
                        {node.label}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + 14}
                        textAnchor="middle"
                        fontSize="10"
                        fontFamily="monospace"
                        fill={isActive ? "#E6F4F4" : "#5E554A"}
                      >
                        {node.sub}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-[10px] bg-[#EAEFFA] border border-[#2B4C8C]/20 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[12px] font-semibold text-[#1E3A6E] block">
                {activeNode.label} ({activeNode.sub})
              </span>
              <p className="text-[12.5px] text-[#1E3A6E]/90 truncate sm:whitespace-normal">
                {activeNode.detail}
              </p>
            </div>
            <Link
              href={activeNode.href}
              className="h-8 px-3 rounded-[7px] bg-[#2B4C8C] hover:bg-[#1E3A6E] text-[#FFFFFF] text-[12px] font-medium inline-flex items-center gap-1 shrink-0 transition-[background-color] duration-150"
            >
              <span>Open</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
