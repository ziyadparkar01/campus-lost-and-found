package com.campusconnect.security;

import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class RateLimitService {

    private static final int MAX_REQUESTS = 30;
    private static final long WINDOW = Duration.ofMinutes(1).toNanos();

    private final Map<Key, Deque<Long>> attempts = new HashMap<>();
    private long lastCleanup = System.nanoTime();

    public synchronized boolean allow(String ip, String path) {
        long now = System.nanoTime();
        if (now - lastCleanup >= WINDOW) {
            attempts.values().removeIf(times -> now - times.getLast() >= WINDOW);
            lastCleanup = now;
        }
        Deque<Long> times = attempts.computeIfAbsent(new Key(ip, path), key -> new ArrayDeque<>());
        while (!times.isEmpty() && now - times.getFirst() >= WINDOW) {
            times.removeFirst();
        }
        if (times.size() >= MAX_REQUESTS) {
            return false;
        }
        times.addLast(now);
        return true;
    }

    public synchronized void clear() {
        attempts.clear();
        lastCleanup = System.nanoTime();
    }

    private record Key(String ip, String path) {}
}
