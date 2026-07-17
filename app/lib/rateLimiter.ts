type Entry = { count: number; windowStart: number};

const userRequests = new Map<string, Entry>();
const ipRequests = new Map<string, Entry>();

const WINDOW_MS = 60*1000;
const USER_LIMIT = 5;
const IP_LIMIT= 20;

function checkLimit(store: Map<string, Entry>, key: string, limit: number) {
    const now = Date.now();
    const entry = store.get(key);

    if(!entry || now - entry.windowStart >= WINDOW_MS) {
        store.set(key, {count: 1, windowStart: now});
        return {limited: false};
    }

    if(entry.count >= limit) {
        const retryAfterMs = WINDOW_MS - (now - entry.windowStart);
        return {limited: true, retryAfterMs};
    }

    entry.count+=1;
    return {limited: false};
}

export function checkUserLimit(userId: string){
    return checkLimit(userRequests, userId, USER_LIMIT);
}

export function checkIpLimit(ip: string){
    return checkLimit(ipRequests, ip, IP_LIMIT);
}