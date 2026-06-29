"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ChartCardProps {
  data?: {
    month: string;
    requested: number;
    submitted: number;
    approved: number;
  }[];
  isLoading?: boolean;
}

export function ChartCard({ data, isLoading }: ChartCardProps) {
  return (
    <Card className="lg:col-span-2 p-6 flex flex-col h-[320px]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
            Quotation Activity
          </h3>
          <p className="text-[12px] text-[var(--color-text-secondary)] mt-0.5">
            Monthly overview
          </p>
        </div>
        <div className="flex items-center gap-4">
          {[
            ["Requested", "#8C5A2B"],
            ["Submitted", "#D9A441"],
            ["Approved", "#4CAF6D"],
          ].map(([label, color]) => (
            <div key={label as string} className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: color as string }}
              />
              <span className="text-[11px] text-[var(--color-text-secondary)]">
                {label as string}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 w-full">
        {isLoading ? (
          <div className="w-full h-full flex flex-col gap-2 justify-end">
            <Skeleton className="w-full h-[80%]" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-border)"
                opacity={0.5}
                vertical={false}
              />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "var(--color-text-secondary)" }}
                axisLine={false}
                tickLine={false}
                dy={10}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--color-text-secondary)" }}
                axisLine={false}
                tickLine={false}
                dx={-10}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)",
                  fontSize: 12,
                  color: "var(--color-text-primary)",
                }}
              />
              <Line
                type="monotone"
                dataKey="requested"
                stroke="#8C5A2B"
                strokeWidth={2}
                dot={false}
                name="Requested"
              />
              <Line
                type="monotone"
                dataKey="submitted"
                stroke="#D9A441"
                strokeWidth={2}
                dot={false}
                name="Submitted"
              />
              <Line
                type="monotone"
                dataKey="approved"
                stroke="#4CAF6D"
                strokeWidth={2}
                dot={false}
                name="Approved"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
