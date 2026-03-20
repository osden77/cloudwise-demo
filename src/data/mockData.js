export const wasteItems = [
  { id: 1, type: "EC2", label: "Idle EC2 Instances (3)", detail: "Running but <5% CPU for 14+ days", cost: 1240, severity: "high", service: "EC2" },
  { id: 2, type: "EBS", label: "Orphaned EBS Volumes (7)", detail: "Unattached for 30+ days", cost: 890, severity: "high", service: "EBS" },
  { id: 3, type: "RDS", label: "Oversized RDS Instance", detail: "db.r5.xlarge → db.r5.large recommended", cost: 717, severity: "medium", service: "RDS" },
  { id: 4, type: "EIP", label: "Unused Elastic IPs (4)", detail: "Not associated with running instances", cost: 87, severity: "low", service: "EC2" },
  { id: 5, type: "LB", label: "Idle Load Balancers (2)", detail: "0 requests in last 14 days", cost: 45, severity: "low", service: "ELB" },
  { id: 6, type: "S3", label: "S3 Incomplete Multipart Uploads", detail: "Stale uploads consuming 420GB", cost: 9, severity: "low", service: "S3" },
  { id: 7, type: "NAT", label: "Underutilised NAT Gateway", detail: "<2% utilisation — consider VPC endpoints", cost: 112, severity: "medium", service: "VPC" },
  { id: 8, type: "SNAP", label: "Stale EBS Snapshots (23)", detail: "Older than 90 days, no retention policy", cost: 67, severity: "low", service: "EBS" },
  { id: 9, type: "ECR", label: "Unused ECR Images", detail: "No pulls in 60+ days, 38GB stored", cost: 15, severity: "low", service: "ECR" },
  { id: 10, type: "CF", label: "CloudFront Disabled Distribution", detail: "No traffic for 45 days", cost: 22, severity: "low", service: "CloudFront" },
  { id: 11, type: "REDIS", label: "Oversized ElastiCache Cluster", detail: "cache.r6g.xlarge → cache.r6g.medium", cost: 340, severity: "medium", service: "ElastiCache" },
  { id: 12, type: "SG", label: "Unused Security Groups (18)", detail: "Not attached to any resource", cost: 0, severity: "low", service: "EC2" },
];

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function generateCostHistory() {
  const history = [];
  const startDate = new Date(2024, 11, 21); // Dec 21, 2024

  for (let i = 1; i <= 90; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i - 1);
    const label = `${monthNames[date.getMonth()]} ${date.getDate()}`;

    let cost;
    let isSpike = false;

    if (i <= 74) {
      cost = Math.round(220 + Math.random() * 60);
    } else if (i <= 82) {
      cost = Math.round(380 + Math.random() * 40);
      isSpike = true;
    } else {
      cost = Math.round(195 + Math.random() * 35);
    }

    history.push({ day: i, date: label, cost, isSpike });
  }

  return history;
}

export const costHistory = generateCostHistory();

export const serviceBreakdown = [
  { name: "EC2", value: 4100, color: "#FF6B35" },
  { name: "RDS", value: 1890, color: "#4ECDC4" },
  { name: "S3", value: 820, color: "#45B7D1" },
  { name: "Lambda", value: 340, color: "#96CEB4" },
  { name: "Other", value: 1200, color: "#DDA0DD" },
];

export const alerts = [
  { id: 1, level: "high", message: "Spike detected: EC2 costs up 52% vs last week", time: "3 hours ago", icon: "red" },
  { id: 2, level: "medium", message: "Idle instance detected: i-0abc123def456 has <2% CPU for 14 days", time: "6 hours ago", icon: "yellow" },
  { id: 3, level: "low", message: "Orphaned EBS volume vol-0xyz789 detected (120GB)", time: "Yesterday, 2:14 PM", icon: "yellow" },
  { id: 4, level: "success", message: "RDS rightsizing completed — db.r5.xlarge → db.r5.large", time: "Yesterday, 9:00 AM", icon: "green" },
  { id: 5, level: "success", message: "7 stale snapshots deleted — $67/mo saved", time: "2 days ago", icon: "green" },
  { id: 6, level: "high", message: "Data transfer anomaly: $340 in 4 hours (us-east-1 → eu-west-1)", time: "3 days ago", icon: "red" },
];

export const mockCopilotResponses = {
  "What's my most expensive service?": "**EC2 is your most expensive service at $4,100/mo (49% of your total bill).**\n\n• EC2 currently running 23 instances across 3 regions\n• 3 instances identified as idle (<5% CPU for 14+ days)\n• 1 instance is significantly oversized for its workload\n\n**Recommended action:** Rightsize or stop the 3 idle EC2 instances → **saves $1,240/mo ($14,880/yr)**.\n\nConsider also reviewing reserved instance coverage — on-demand pricing is currently being used for baseline workloads.",

  "How can I reduce EC2 costs?": "**EC2 Cost Reduction Opportunities — $1,327/mo recoverable:**\n\n• **3 idle instances** (i-0abc123def456, i-0def789abc123, i-0ghi456jkl789) — <5% CPU for 14+ days → stop or terminate → **saves $1,240/mo**\n• **Rightsizing opportunity** — 1 c5.4xlarge running at 12% avg CPU, recommended: c5.xlarge → **saves $87/mo**\n• **Reserved Instance coverage** — 8 on-demand instances eligible for 1-yr RIs → estimated **34% discount**\n\n**Recommended action:** Run the CloudWise Remediation agent to stop the 3 idle instances automatically with a safety snapshot.",

  "Show me orphaned resources?": "**Orphaned Resources Detected — $977/mo in waste:**\n\n• **7 unattached EBS volumes** (vol-0xyz789, vol-0abc123, +5 more) — unattached for 30+ days, 340GB total → **$890/mo**\n• **4 unused Elastic IPs** — not associated with any running instance → **$87/mo**\n• **18 unused security groups** — no attached resources (no direct cost but security risk)\n\n**Recommended action:** Delete the 7 orphaned EBS volumes after confirming no data needed → **saves $890/mo immediately**. Release the 4 unattached Elastic IPs → **saves $87/mo**.",

  "What would I save if I rightsized my RDS?": "**RDS Rightsizing Analysis — db.r5.xlarge → db.r5.large:**\n\n• Current instance: db.r5.xlarge — 4 vCPU, 32GB RAM — **$1,434/mo**\n• Recommended: db.r5.large — 2 vCPU, 16GB RAM — **$717/mo**\n• Peak CPU utilisation over last 30 days: **18%** (well below 50% threshold)\n• Peak memory utilisation: **31%** — headroom available on db.r5.large\n\n**Projected savings: $717/mo = $8,604/yr**\n\n**Recommended action:** Approve the CloudWise Remediation plan to resize during next maintenance window (low risk, ~4 min downtime).",
};
