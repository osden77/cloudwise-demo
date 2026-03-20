import { useState } from 'react';
import { CheckCircle, XCircle, Loader2, RotateCcw, Shield, Clock, AlertTriangle, ChevronDown } from 'lucide-react';
import { wasteItems } from '../data/mockData';

function getRemediationPlan(item) {
  switch (item.type) {
    case 'EC2':
      return {
        instance: 'i-0abc123def456 (c5.4xlarge, us-east-1a)',
        steps: [
          'Stop instance i-0abc123def456',
          'Create EBS snapshot backup',
          'Tag with cloudwise:stopped + timestamp',
        ],
        saving: item.cost,
        risk: 'Low',
      };
    case 'EBS':
      return {
        instance: 'vol-0xyz789abc (340 GB, us-east-1a)',
        steps: [
          'Verify volume is unattached',
          'Create final snapshot for backup',
          'Delete orphaned EBS volumes (7)',
        ],
        saving: item.cost,
        risk: 'Low',
      };
    case 'RDS':
      return {
        instance: 'db-prod-1 (db.r5.xlarge, us-east-1)',
        steps: [
          'Validate CPU/memory headroom over 30 days',
          'Schedule maintenance window for resize',
          'Modify instance class to db.r5.large',
        ],
        saving: item.cost,
        risk: 'Medium',
      };
    case 'EIP':
      return {
        instance: 'eip-0aabbccdd (4 addresses)',
        steps: [
          'Confirm IPs are unassociated',
          'Release Elastic IP addresses (4)',
          'Log release in CloudWise audit trail',
        ],
        saving: item.cost,
        risk: 'Low',
      };
    case 'LB':
      return {
        instance: 'alb-prod-idle (us-east-1)',
        steps: [
          'Verify zero active connections',
          'Remove listener rules',
          'Delete idle load balancers (2)',
        ],
        saving: item.cost,
        risk: 'Low',
      };
    case 'S3':
      return {
        instance: 's3://acme-data-lake (420 GB uploads)',
        steps: [
          'List incomplete multipart uploads',
          'Abort uploads older than 7 days',
          'Enable lifecycle rule to prevent recurrence',
        ],
        saving: item.cost,
        risk: 'Low',
      };
    case 'NAT':
      return {
        instance: 'nat-0aabbccdd (us-east-1a)',
        steps: [
          'Identify traffic patterns on NAT gateway',
          'Create VPC endpoint for S3/DynamoDB',
          'Update route tables to use VPC endpoints',
        ],
        saving: item.cost,
        risk: 'Medium',
      };
    case 'SNAP':
      return {
        instance: 'EBS snapshots (23 items, >90 days)',
        steps: [
          'Identify snapshots with no retention policy',
          'Deregister AMIs using old snapshots',
          'Delete stale snapshots (23)',
        ],
        saving: item.cost,
        risk: 'Low',
      };
    case 'ECR':
      return {
        instance: 'ecr/acme-app (38 GB stored)',
        steps: [
          'Identify images with no pulls in 60+ days',
          'Tag for deletion review',
          'Delete unused ECR image versions',
        ],
        saving: item.cost,
        risk: 'Low',
      };
    case 'CF':
      return {
        instance: 'E1EXAMPLE123456 (us-east-1)',
        steps: [
          'Confirm no active origins or traffic',
          'Disable CloudFront distribution',
          'Delete disabled distribution',
        ],
        saving: item.cost,
        risk: 'Low',
      };
    case 'REDIS':
      return {
        instance: 'redis-prod-cluster (cache.r6g.xlarge)',
        steps: [
          'Analyse memory and CPU utilisation',
          'Schedule maintenance window',
          'Resize to cache.r6g.medium',
        ],
        saving: item.cost,
        risk: 'Medium',
      };
    case 'SG':
      return {
        instance: 'Security groups (18 unused)',
        steps: [
          'Scan for unattached security groups',
          'Confirm no dependencies in IAM or VPC',
          'Delete unused security groups (18)',
        ],
        saving: item.cost,
        risk: 'Low',
      };
    default:
      return {
        instance: 'Unknown resource',
        steps: ['Analyse resource', 'Plan remediation', 'Execute safely'],
        saving: item.cost,
        risk: 'Low',
      };
  }
}

export default function Remediation() {
  const [selectedId, setSelectedId] = useState(1);
  const [status, setStatus] = useState('idle'); // idle | executing | done | rejected
  const [activeStep, setActiveStep] = useState(-1);
  const [showRollbackModal, setShowRollbackModal] = useState(false);

  const selectedItem = wasteItems.find(w => w.id === selectedId);
  const plan = getRemediationPlan(selectedItem);

  function handleApprove() {
    setStatus('executing');
    setActiveStep(0);

    plan.steps.forEach((_, i) => {
      setTimeout(() => setActiveStep(i), i * 900);
    });

    setTimeout(() => {
      setStatus('done');
      setActiveStep(-1);
    }, plan.steps.length * 900 + 500);
  }

  function handleReject() {
    setStatus('rejected');
  }

  function handleReset() {
    setStatus('idle');
    setActiveStep(-1);
  }

  function handleRollbackConfirm() {
    setShowRollbackModal(false);
    setStatus('idle');
    setActiveStep(-1);
  }

  function handleSelectChange(e) {
    setSelectedId(Number(e.target.value));
    setStatus('idle');
    setActiveStep(-1);
  }

  const riskColors = { Low: 'text-green-400', Medium: 'text-amber-400', High: 'text-red-400' };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Agentic Remediation</h1>
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Shield className="w-4 h-4 text-blue-400" />
          <span>IAM Session: Isolated, 15-min TTL</span>
        </div>
      </div>

      {/* Waste item selector */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <label className="block text-slate-400 text-sm font-medium mb-2">Select Waste Item to Remediate</label>
        <div className="relative">
          <select
            value={selectedId}
            onChange={handleSelectChange}
            className="w-full bg-slate-700 border border-slate-600 text-white rounded-lg px-4 py-3 appearance-none outline-none focus:border-blue-500 transition-colors pr-10 text-sm"
          >
            {wasteItems.map(item => (
              <option key={item.id} value={item.id}>
                {item.label} — ${item.cost.toLocaleString()}/mo
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Remediation Plan */}
      <div className={`bg-slate-800 border rounded-xl p-6 space-y-5 transition-all ${status === 'rejected' ? 'border-slate-600 opacity-60' : 'border-slate-700'}`}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-white font-semibold text-lg">Remediation Plan</h2>
            <p className="text-slate-400 text-sm mt-1 font-mono">{plan.instance}</p>
          </div>
          {status === 'rejected' && (
            <span className="bg-slate-600 text-slate-300 border border-slate-500 rounded-full px-3 py-1 text-xs font-medium">
              Deferred
            </span>
          )}
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {plan.steps.map((step, i) => {
            const isActive = status === 'executing' && activeStep === i;
            const isDone = status === 'done' || (status === 'executing' && activeStep > i);

            return (
              <div
                key={i}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 transition-all ${
                  isActive
                    ? 'bg-blue-500/10 border border-blue-500/30'
                    : isDone
                    ? 'bg-green-500/5 border border-green-500/20'
                    : 'bg-slate-700/50 border border-slate-600/50'
                }`}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  isDone ? 'bg-green-500 text-white' : isActive ? 'bg-blue-500 text-white' : 'bg-slate-600 text-slate-300'
                }`}>
                  {isDone ? '✓' : i + 1}
                </div>
                <span className={`text-sm flex-1 ${isDone ? 'text-green-300' : isActive ? 'text-blue-300' : 'text-slate-300'}`}>
                  {step}
                </span>
                {isActive && <Loader2 className="w-4 h-4 text-blue-400 animate-spin flex-shrink-0" />}
                {isDone && <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />}
              </div>
            );
          })}
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-700">
          <div>
            <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Monthly Savings</p>
            <p className="text-green-400 font-bold text-lg">${plan.saving.toLocaleString()}/mo</p>
            <p className="text-slate-400 text-xs">${(plan.saving * 12).toLocaleString()}/yr</p>
          </div>
          <div>
            <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Risk Level</p>
            <p className={`font-semibold text-lg ${riskColors[plan.risk]}`}>
              {plan.risk === 'Low' ? '✅' : plan.risk === 'Medium' ? '⚠️' : '❌'} {plan.risk}
            </p>
          </div>
          <div>
            <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">IAM Session</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Clock className="w-4 h-4 text-blue-400" />
              <p className="text-blue-400 text-sm font-medium">Isolated, 15-min TTL</p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        {status === 'idle' && (
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleApprove}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-lg py-3 font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              Approve & Execute
            </button>
            <button
              onClick={handleReject}
              className="flex-1 border border-red-500/50 text-red-400 hover:bg-red-500/10 rounded-lg py-3 font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <XCircle className="w-4 h-4" />
              Reject
            </button>
          </div>
        )}

        {status === 'executing' && (
          <div className="flex items-center justify-center gap-3 py-2">
            <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
            <span className="text-blue-400 font-medium">Executing remediation plan...</span>
          </div>
        )}

        {status === 'rejected' && (
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        )}
      </div>

      {/* Success panel */}
      {status === 'done' && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-green-400 font-bold text-xl">Remediation Complete</h3>
              <p className="text-green-300 font-semibold mt-1">${plan.saving.toLocaleString()}/mo saved</p>
              <div className="mt-3 space-y-1 text-slate-300 text-sm">
                <p><span className="text-slate-500">Action taken:</span> {plan.steps[plan.steps.length - 1]}</p>
                <p><span className="text-slate-500">Timestamp:</span> {new Date().toLocaleString()}</p>
                <p><span className="text-slate-500">Session:</span> Terminated (15-min TTL expired)</p>
              </div>
              <button
                onClick={() => setShowRollbackModal(true)}
                className="mt-4 flex items-center gap-2 border border-slate-600 text-slate-400 hover:text-slate-200 hover:border-slate-500 rounded-lg px-4 py-2 text-sm transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Rollback
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rollback Modal */}
      {showRollbackModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-amber-400" />
              <h3 className="text-white font-semibold text-lg">Confirm Rollback</h3>
            </div>
            <p className="text-slate-400 text-sm mb-6">
              Are you sure? This will reverse the action and restore the previous state.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleRollbackConfirm}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-lg py-2.5 font-semibold transition-colors text-sm"
              >
                Confirm Rollback
              </button>
              <button
                onClick={() => setShowRollbackModal(false)}
                className="flex-1 border border-slate-600 text-slate-300 hover:bg-slate-700 rounded-lg py-2.5 font-semibold transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
