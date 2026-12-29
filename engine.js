// IRYS Blackboard MCP. MIT license in LICENSE.txt.
window.original = function(){
let entryCounter = 0;
let signalCounter = 0;
function genEntryId() {
    return `e${++entryCounter}`;
}
function genSignalId() {
    return `s${++signalCounter}`;
}
function bbSummary(bb) {
    const active = bb.entries.filter(e => e.status === "active");
    const typeCounts = {};
    for (const e of active)
        typeCounts[e.type] = (typeCounts[e.type] || 0) + 1;
    const openSigs = bb.signals.filter(s => s.status === "open");
    return {
        iteration: bb.iteration,
        total_entries: bb.entries.length,
        active_entries: active.length,
        entry_types: typeCounts,
        open_signals: openSigs.length,
        critical_signals: openSigs.filter(s => s.priority === "critical").length,
        documents: bb.documents.length,
        documents_unread: bb.documents.filter(d => d.read_status === "unread").length,
    };
}
function addEntriesToBb(bb, rawEntries, workerId) {
    const validTypes = new Set(["observation", "analysis", "calculation", "strategy", "gap"]);
    const newEntries = [];
    const newSignals = [];
    for (const raw of rawEntries) {
        if (typeof raw !== "object" || raw === null)
            continue;
        const ed = raw;
        let entryType = String(ed.type || "observation");
        if (!validTypes.has(entryType))
            entryType = "observation";
        let conf = typeof ed.confidence === "number" ? ed.confidence : 0.7;
        conf = Math.max(0, Math.min(1, conf));
        let source = null;
        if (ed.source && typeof ed.source === "object") {
            const s = ed.source;
            source = {
                document: String(s.document || ""),
                section: String(s.section || ""),
                evidence: String(s.evidence || ""),
            };
        }
        const strList = (v) => {
            if (!Array.isArray(v))
                return [];
            return v.filter(x => typeof x === "string");
        };
        const entry = {
            id: genEntryId(),
            type: entryType,
            label: String(ed.label || ""),
            content: String(ed.content || ""),
            source,
            confidence: conf,
            status: "active",
            tags: strList(ed.tags),
            created_by: workerId,
            iteration: bb.iteration,
            opens_questions: strList(ed.opens_questions),
            supports_entries: strList(ed.supports_entries),
            contradicts_entries: strList(ed.contradicts_entries),
            supersedes_entries: strList(ed.supersedes_entries),
            addresses_signals: strList(ed.addresses_signals),
        };
        bb.entries.push(entry);
        newEntries.push(entry);
        for (const q of entry.opens_questions) {
            if (!q.trim())
                continue;
            const exists = bb.signals.some(s => s.status === "open" && s.content.toLowerCase() === q.toLowerCase());
            if (!exists) {
                const sig = {
                    id: genSignalId(),
                    type: "question",
                    content: q,
                    origin_entry: entry.id,
                    priority: "medium",
                    status: "open",
                    addressed_by: null,
                    iteration_created: bb.iteration,
                };
                bb.signals.push(sig);
                newSignals.push(sig);
            }
        }
        for (const cId of entry.contradicts_entries) {
            const target = bb.entries.find(e => e.id === cId);
            if (target && target.status === "active") {
                target.status = "disputed";
                target.confidence = Math.max(0, target.confidence - 0.15);
            }
        }
        for (const sId of entry.addresses_signals) {
            const sig = bb.signals.find(s => s.id === sId);
            if (sig && sig.status === "open") {
                sig.status = "addressed";
                sig.addressed_by = entry.id;
            }
        }
        for (const sId of entry.supersedes_entries) {
            const target = bb.entries.find(e => e.id === sId);
            if (target)
                target.status = "superseded";
        }
        for (const sId of entry.supports_entries) {
            const target = bb.entries.find(e => e.id === sId);
            if (target && target.status === "active") {
                target.confidence = Math.min(1, target.confidence + 0.05);
            }
        }
    }
    return { newEntries, newSignals };
}
function entryDict(e) {
    const d = {
        id: e.id, type: e.type, content: e.content,
        confidence: e.confidence, status: e.status,
        tags: e.tags, created_by: e.created_by, iteration: e.iteration,
    };
    if (e.label)
        d.label = e.label;
    if (e.source)
        d.source = e.source;
    if (e.opens_questions.length)
        d.opens_questions = e.opens_questions;
    if (e.supports_entries.length)
        d.supports_entries = e.supports_entries;
    if (e.contradicts_entries.length)
        d.contradicts_entries = e.contradicts_entries;
    if (e.supersedes_entries.length)
        d.supersedes_entries = e.supersedes_entries;
    if (e.addresses_signals.length)
        d.addresses_signals = e.addresses_signals;
    return d;
}
function signalDict(s) {
    return {
        id: s.id, type: s.type, content: s.content,
        origin_entry: s.origin_entry, priority: s.priority,
        status: s.status, addressed_by: s.addressed_by,
        iteration_created: s.iteration_created,
    };
}
function docDict(d) {
    return {
        id: d.id, name: d.name, sections: d.sections,
        sections_read: d.sections_read, read_status: d.read_status,
        text_length: d.text.length,
    };
}
function saveState() { }
function renderAddSignal() { }
function toolResult(payload) { return payload; }
function ask(bb, content, priority) {
    const signal_type = 'question', origin_entry = '';
    const exists = bb.signals.some(s => s.status === "open" && s.content.toLowerCase() === content.toLowerCase());
    if (exists) {
        const payload = { deduped: true, summary: bbSummary(bb) };
        const fakeSig = { id: "", type: signal_type, content, origin_entry: origin_entry || "", priority: priority || "medium", status: "open", addressed_by: null, iteration_created: bb.iteration };
        return toolResult(payload, renderAddSignal(fakeSig, true, bb));
    }
    const sig = {
        id: genSignalId(),
        type: signal_type,
        content,
        origin_entry: origin_entry || "",
        priority: priority || "medium",
        status: "open",
        addressed_by: null,
        iteration_created: bb.iteration,
    };
    bb.signals.push(sig);
    saveState(bb);
    const payload = {
        signal: signalDict(sig),
        deduped: false,
        summary: bbSummary(bb),
    };
    return toolResult(payload, renderAddSignal(sig, false, bb));
}
function readiness(bb) {
    const openSigs = bb.signals.filter(s => s.status === "open");
    const critical = openSigs.filter(s => s.priority === "critical");
    const high = openSigs.filter(s => s.priority === "high");
    const disputed = bb.entries.filter(e => e.status === "disputed");
    const unread = bb.documents.filter(d => d.read_status === "unread");
    const partial = bb.documents.filter(d => d.read_status === "partially_read");
    const blockers = [];
    if (critical.length)
        blockers.push(`${critical.length} critical signal(s) unresolved`);
    if (disputed.length)
        blockers.push(`${disputed.length} disputed entry/entries`);
    if (unread.length)
        blockers.push(`${unread.length} document(s) completely unread`);
    const payload = {
        converged: blockers.length === 0,
        blockers,
        critical_signals: critical.map(signalDict),
        high_signals: high.map(signalDict),
        disputed_entries: disputed.map(entryDict),
        unread_documents: unread.map(docDict),
        partially_read_documents: partial.map(docDict),
        summary: bbSummary(bb),
    };
    return payload;
}
return { ask, readiness, add: addEntriesToBb, reload(bb) { let copy = JSON.parse(JSON.stringify(bb)); return copy; } };

};
window.patched = function(){
let entryCounter = 0;
let signalCounter = 0;
function genEntryId() {
    return `e${++entryCounter}`;
}
function genSignalId() {
    return `s${++signalCounter}`;
}
const priorities = ["low", "medium", "high", "critical"];
function raisePriority(signal, requested) {
    if (!requested || priorities.indexOf(requested) <= priorities.indexOf(signal.priority))
        return false;
    signal.priority = requested;
    return true;
}
// Only explicit supersession invalidates an answer. A new note alone is not a correction.
function reopen(signal, iteration) {
    signal.status = "open";
    signal.addressed_by = null;
    signal.iteration_created = iteration;
}
// Older servers left links to superseded answers. Repair the in-memory view without
// writing on read. Only trust a replacement that explicitly addresses this question.
function reconcileAnswers(bb) {
    const byId = new Map(bb.entries.map(e => [e.id, e]));
    const replacements = new Map();
    for (const entry of bb.entries) {
        for (const previous of entry.supersedes_entries ?? []) {
            replacements.set(previous, entry);
        }
    }
    for (const signal of bb.signals) {
        if (signal.status !== "addressed" || !signal.addressed_by)
            continue;
        let answer = byId.get(signal.addressed_by);
        if (answer && answer.status !== "superseded" && answer.status !== "retracted")
            continue;
        const visited = new Set();
        while (answer?.status === "superseded" && !visited.has(answer.id)) {
            visited.add(answer.id);
            answer = replacements.get(answer.id);
        }
        if (answer?.status === "active" && answer.addresses_signals.includes(signal.id)) {
            signal.addressed_by = answer.id;
        }
        else {
            reopen(signal, bb.iteration);
        }
    }
}
function bbSummary(bb) {
    const active = bb.entries.filter(e => e.status === "active");
    const typeCounts = {};
    for (const e of active)
        typeCounts[e.type] = (typeCounts[e.type] || 0) + 1;
    const openSigs = bb.signals.filter(s => s.status === "open");
    return {
        iteration: bb.iteration,
        total_entries: bb.entries.length,
        active_entries: active.length,
        entry_types: typeCounts,
        open_signals: openSigs.length,
        critical_signals: openSigs.filter(s => s.priority === "critical").length,
        documents: bb.documents.length,
        documents_unread: bb.documents.filter(d => d.read_status === "unread").length,
    };
}
function addEntriesToBb(bb, rawEntries, workerId) {
    const validTypes = new Set(["observation", "analysis", "calculation", "strategy", "gap"]);
    const newEntries = [];
    const newSignals = [];
    for (const raw of rawEntries) {
        if (typeof raw !== "object" || raw === null)
            continue;
        const ed = raw;
        let entryType = String(ed.type || "observation");
        if (!validTypes.has(entryType))
            entryType = "observation";
        let conf = typeof ed.confidence === "number" ? ed.confidence : 0.7;
        conf = Math.max(0, Math.min(1, conf));
        let source = null;
        if (ed.source && typeof ed.source === "object") {
            const s = ed.source;
            source = {
                document: String(s.document || ""),
                section: String(s.section || ""),
                evidence: String(s.evidence || ""),
            };
        }
        const strList = (v) => {
            if (!Array.isArray(v))
                return [];
            return v.filter(x => typeof x === "string");
        };
        const entry = {
            id: genEntryId(),
            type: entryType,
            label: String(ed.label || ""),
            content: String(ed.content || ""),
            source,
            confidence: conf,
            status: "active",
            tags: strList(ed.tags),
            created_by: workerId,
            iteration: bb.iteration,
            opens_questions: strList(ed.opens_questions),
            supports_entries: strList(ed.supports_entries),
            contradicts_entries: strList(ed.contradicts_entries),
            supersedes_entries: strList(ed.supersedes_entries),
            addresses_signals: strList(ed.addresses_signals),
        };
        bb.entries.push(entry);
        newEntries.push(entry);
        // Invalidate old answers first so an explicit replacement can answer in this same write.
        if (entry.supersedes_entries.length) {
            const withdrawn = new Set(entry.supersedes_entries);
            withdrawn.delete(entry.id);
            for (const prior of bb.entries) {
                if (withdrawn.has(prior.id))
                    prior.status = "superseded";
            }
            for (const signal of bb.signals) {
                if (signal.status === "addressed" && signal.addressed_by && withdrawn.has(signal.addressed_by)) {
                    reopen(signal, bb.iteration);
                }
            }
        }
        for (const q of entry.opens_questions) {
            if (!q.trim())
                continue;
            const exists = bb.signals.some(s => s.status === "open" && s.content.toLowerCase() === q.toLowerCase());
            if (!exists) {
                const sig = {
                    id: genSignalId(),
                    type: "question",
                    content: q,
                    origin_entry: entry.id,
                    priority: "medium",
                    status: "open",
                    addressed_by: null,
                    iteration_created: bb.iteration,
                };
                bb.signals.push(sig);
                newSignals.push(sig);
            }
        }
        for (const cId of entry.contradicts_entries) {
            const target = bb.entries.find(e => e.id === cId);
            if (target && target.status === "active") {
                target.status = "disputed";
                target.confidence = Math.max(0, target.confidence - 0.15);
            }
        }
        for (const sId of entry.addresses_signals) {
            const sig = bb.signals.find(s => s.id === sId);
            if (sig && sig.status === "open") {
                sig.status = "addressed";
                sig.addressed_by = entry.id;
            }
        }
        for (const sId of entry.supports_entries) {
            const target = bb.entries.find(e => e.id === sId);
            if (target && target.status === "active") {
                target.confidence = Math.min(1, target.confidence + 0.05);
            }
        }
    }
    return { newEntries, newSignals };
}
function entryDict(e) {
    const d = {
        id: e.id, type: e.type, content: e.content,
        confidence: e.confidence, status: e.status,
        tags: e.tags, created_by: e.created_by, iteration: e.iteration,
    };
    if (e.label)
        d.label = e.label;
    if (e.source)
        d.source = e.source;
    if (e.opens_questions.length)
        d.opens_questions = e.opens_questions;
    if (e.supports_entries.length)
        d.supports_entries = e.supports_entries;
    if (e.contradicts_entries.length)
        d.contradicts_entries = e.contradicts_entries;
    if (e.supersedes_entries.length)
        d.supersedes_entries = e.supersedes_entries;
    if (e.addresses_signals.length)
        d.addresses_signals = e.addresses_signals;
    return d;
}
function signalDict(s) {
    return {
        id: s.id, type: s.type, content: s.content,
        origin_entry: s.origin_entry, priority: s.priority,
        status: s.status, addressed_by: s.addressed_by,
        iteration_created: s.iteration_created,
    };
}
function docDict(d) {
    return {
        id: d.id, name: d.name, sections: d.sections,
        sections_read: d.sections_read, read_status: d.read_status,
        text_length: d.text.length,
    };
}
function saveState() { }
function renderAddSignal() { }
function toolResult(payload) { return payload; }
function ask(bb, content, priority) {
    const signal_type = 'question', origin_entry = '';
    const existing = bb.signals.find(s => s.status === "open" && s.content.toLowerCase() === content.toLowerCase());
    if (existing) {
        if (raisePriority(existing, priority))
            saveState(bb);
        const payload = { deduped: true, signal: signalDict(existing), summary: bbSummary(bb) };
        return toolResult(payload, renderAddSignal(existing, true, bb));
    }
    const sig = {
        id: genSignalId(),
        type: signal_type,
        content,
        origin_entry: origin_entry || "",
        priority: priority || "medium",
        status: "open",
        addressed_by: null,
        iteration_created: bb.iteration,
    };
    bb.signals.push(sig);
    saveState(bb);
    const payload = {
        signal: signalDict(sig),
        deduped: false,
        summary: bbSummary(bb),
    };
    return toolResult(payload, renderAddSignal(sig, false, bb));
}
function readiness(bb) {
    const openSigs = bb.signals.filter(s => s.status === "open");
    const critical = openSigs.filter(s => s.priority === "critical");
    const high = openSigs.filter(s => s.priority === "high");
    const disputed = bb.entries.filter(e => e.status === "disputed");
    const unread = bb.documents.filter(d => d.read_status === "unread");
    const partial = bb.documents.filter(d => d.read_status === "partially_read");
    const blockers = [];
    if (critical.length)
        blockers.push(`${critical.length} critical signal(s) unresolved`);
    if (disputed.length)
        blockers.push(`${disputed.length} disputed entry/entries`);
    if (unread.length)
        blockers.push(`${unread.length} document(s) completely unread`);
    const payload = {
        converged: blockers.length === 0,
        blockers,
        critical_signals: critical.map(signalDict),
        high_signals: high.map(signalDict),
        disputed_entries: disputed.map(entryDict),
        unread_documents: unread.map(docDict),
        partially_read_documents: partial.map(docDict),
        summary: bbSummary(bb),
    };
    return payload;
}
return { ask, readiness, add: addEntriesToBb, reload(bb) { let copy = JSON.parse(JSON.stringify(bb)); reconcileAnswers(copy); return copy; } };

};
