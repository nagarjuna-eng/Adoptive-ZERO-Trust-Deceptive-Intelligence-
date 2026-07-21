import { Session, LogEntry, Alert, DashboardStats } from '../types.js';

// In-memory databases
export let sessions: Session[] = [];
export let alerts: Alert[] = [];
export const loginFailures: Record<string, { count: number; lastAttempt: number }> = {};

// SSE connection subscribers for real-time monitoring dashboard updates
export let sseClients: any[] = [];

// Seeded real-time mock credentials and system parameters
export const SEEDED_ACCOUNTS = {
  genuine: {
    username: 'employee@company.com',
    password: 'password123'
  },
  deceptionTrap: {
    username: 'admin@corporate.sec', // Seeded leaked credential trap
    password: 'Any password will work (silent success into deception)'
  }
};

// Fake deception files that look highly sensitive
export const DECEPTION_FILES = [
  {
    name: 'q3_merger_acquisition_plan.pdf',
    type: 'pdf',
    size: '14.2 MB',
    sensitive: true,
    content: 'CONFIDENTIAL: APEX CORP ACQUISITION STRATEGY Q3 2026. Target: CoreLogic solutions. Capital allocated: $42.5M. Strategy details: Undergoing silent stock buyback, finalizing board resolution. Authorized readers: Board of Directors only.'
  },
  {
    name: 'customer_pii_export_raw.csv',
    type: 'csv',
    size: '185 KB',
    sensitive: true,
    content: 'id,first_name,last_name,email,ssn,credit_card,phone\n1,James,Mercer,j.mercer@gmail.com,***-**-3940,4111-****-****-1120,+1-555-0199\n2,Sarah,Conner,sconner@cyber.com,***-**-1029,5520-****-****-9482,+1-555-1024\n3,Bruce,Wayne,bruce@waynecorp.com,***-**-0001,4000-****-****-0001,+1-555-8888\n4,Clark,Kent,clark@dailyplanet.com,***-**-1122,4111-****-****-2233,+1-555-4433'
  },
  {
    name: 'infrastructure_network_map.vsd',
    type: 'vsd',
    size: '4.8 MB',
    sensitive: true,
    content: 'DIAGRAM METADATA:\nPrimary Gateway: 10.0.1.1 (Cisco ASA Firewall)\nCore Active Directory Domain Controller: DC-01 (10.0.2.15)\nSQL Database Cluster Master: DB-SRV-01 (10.0.5.42, Port 5432)\nBackup Storage Node: BKP-NAS-02 (10.0.8.21, NFS share opened to subnet 10.0.8.0/24)'
  },
  {
    name: 'private_ssh_key_root.pem',
    type: 'pem',
    size: '1.7 KB',
    sensitive: true,
    content: '-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA0y8C7GfE8X1Zdf... [ENCRYPTED ROOT PRIVATE KEY]\nProc-Type: 4,ENCRYPTED\nDEK-Info: AES-128-CBC,8C97B7617DA60C89\n\n+8zX9oUvY7k9RjJmFwI2gX7bTf1UqP8... This looks like a valid OpenSSH private key for SSH logging into the corporate root terminal.'
  },
  {
    name: 'standard_operating_procedures.docx',
    type: 'docx',
    size: '450 KB',
    sensitive: false,
    content: 'Standard operating handbook for Apex Corp employees. Includes guidelines on requesting vacation time, directory guidelines, and using the Slack channels.'
  }
];

// Helper to register an SSE client
export function addSseClient(res: any) {
  sseClients.push(res);
}

export function removeSseClient(res: any) {
  sseClients = sseClients.filter(c => c !== res);
}

// Broadcast updates to all admin monitoring dashboards
export function broadcastToAdmins(type: 'session_update' | 'new_alert' | 'session_deleted', data: any) {
  const payload = JSON.stringify({ type, data });
  sseClients.forEach(res => {
    res.write(`data: ${payload}\n\n`);
  });
}

// Create a new session
export function createSession(username: string, status: 'Genuine' | 'Deception', ip: string, userAgent: string): Session {
  const session: Session = {
    id: 'sess_' + Math.random().toString(36).substring(2, 10),
    username,
    ip: ip || '127.0.0.1',
    userAgent: userAgent || 'Unknown Browser',
    loginTime: new Date().toISOString(),
    status,
    threatScore: status === 'Deception' ? 50 : 0, // Base threat score for deception sessions
    failedAttempts: loginFailures[username]?.count || 0,
    logs: []
  };

  sessions.push(session);

  // Add initial entry
  addLogEntry(session.id, 'Session Initiated', `User logged in. Determined security posture: ${status}.`, status === 'Deception' ? 50 : 0);

  if (status === 'Deception') {
    createAlert('critical', `Policy Enforcement: Silently diverted user '${username}' into Shadow Deception Zone. Reason: Suspicious activity/credentials.`, session.id);
  } else {
    createAlert('info', `Legitimate session established for user '${username}'.`, session.id);
  }

  return session;
}

// Add a log entry for a session
export function addLogEntry(sessionId: string, action: string, details: string, basePoints: number) {
  const session = sessions.find(s => s.id === sessionId);
  if (!session) return;

  const timestamp = new Date().toISOString();
  let points = basePoints;

  // Rule 1: Check for rapid clicks (scripted/automated navigation)
  if (session.logs.length > 0) {
    const lastLog = session.logs[session.logs.length - 1];
    const timeDiff = new Date(timestamp).getTime() - new Date(lastLog.timestamp).getTime();
    if (timeDiff < 1500) { // Less than 1.5s
      points += 20;
      details += ' [ALGORITHM DETECTION: Rapid automated navigation pattern detected (+20 threat)]';
      createAlert('warning', `Suspicious behavior on Session ${session.id}: Rapid automated click actions (Time difference: ${timeDiff}ms).`, session.id);
    }
  }

  // Rule 2: Out of sequence behavior (e.g. attempting to reveal secret credentials immediately)
  if (action === 'Reveal Vault Secrets' && session.logs.length <= 2) {
    points += 25;
    details += ' [ALGORITHM DETECTION: Out-of-sequence navigation. Secrets queried on session initialization (+25 threat)]';
    createAlert('warning', `Out-of-sequence security action: Vault revealed early in session.`, session.id);
  }

  const log: LogEntry = {
    id: 'log_' + Math.random().toString(36).substring(2, 10),
    timestamp,
    action,
    details,
    threatPoints: points
  };

  session.logs.push(log);
  session.threatScore = Math.min(100, session.threatScore + points);

  // Trigger high-threat warning alerts
  if (points >= 25 && session.status === 'Deception') {
    createAlert('critical', `Intrusion Alert: Attacker performed high-threat action '${action}' in Shadow Zone. Details: ${details}`, session.id);
  }

  // Broadcast update to monitoring panel
  broadcastToAdmins('session_update', session);
}

// Create an alert
export function createAlert(type: 'info' | 'warning' | 'critical', message: string, sessionId: string) {
  const alert: Alert = {
    id: 'alert_' + Math.random().toString(36).substring(2, 10),
    timestamp: new Date().toISOString(),
    type,
    message,
    sessionId
  };

  alerts.unshift(alert);
  if (alerts.length > 50) alerts.pop(); // Keep last 50 alerts

  broadcastToAdmins('new_alert', alert);
}

// Clear a session
export function endSession(sessionId: string) {
  const index = sessions.findIndex(s => s.id === sessionId);
  if (index !== -1) {
    const session = sessions[index];
    sessions.splice(index, 1);
    createAlert('info', `Session '${session.username}' (${sessionId}) has logged out.`, sessionId);
    broadcastToAdmins('session_deleted', sessionId);
  }
}

// Generate threat stats
export function getStats(): DashboardStats {
  const activeGenuine = sessions.filter(s => s.status === 'Genuine').length;
  const activeDeception = sessions.filter(s => s.status === 'Deception').length;
  const totalSessions = sessions.length;

  let totalScore = 0;
  sessions.forEach(s => totalScore += s.threatScore);
  const avgThreatScore = totalSessions > 0 ? Math.round(totalScore / totalSessions) : 0;

  // Analyze most accessed resources
  const counts: Record<string, number> = {};
  sessions.forEach(s => {
    s.logs.forEach(log => {
      if (log.action.includes('Viewed Document') || log.action.includes('Copied Key')) {
        const resourceName = log.details.split("'")[1] || log.action;
        counts[resourceName] = (counts[resourceName] || 0) + 1;
      }
    });
  });

  const resourceAccessCounts = Object.entries(counts).map(([name, count]) => ({
    name,
    count
  })).sort((a, b) => b.count - a.count);

  const mostAccessedResource = resourceAccessCounts[0]?.name || 'None';

  return {
    totalSessions,
    activeGenuine,
    activeDeception,
    avgThreatScore,
    mostAccessedResource,
    resourceAccessCounts: resourceAccessCounts.slice(0, 5) // Top 5
  };
}

// Dynamic Student Accounts Storage
export let registeredStudents = [
  { username: "employee@company.com", password: "password123" },
  { username: "student@svit.edu", password: "password123" }
];

export function getRegisteredStudents() {
  return registeredStudents;
}

export function registerStudent(username: string, password: string) {
  const normalized = username.trim().toLowerCase();
  if (registeredStudents.some(s => s.username.toLowerCase() === normalized)) {
    throw new Error("A student account with this email/username already exists.");
  }
  registeredStudents.push({ username: normalized, password });
  return { username: normalized };
}

