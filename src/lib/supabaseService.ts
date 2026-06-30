import { supabase } from "./supabase";
import { Lead, Event, MediaFile, Payment, Studio, Role } from "../types";

// Helper to convert snake_case to camelCase
const toCamel = (obj: any) => {
    if (!obj) return obj;
    if (Array.isArray(obj)) return obj.map(toCamel);
    if (typeof obj !== "object") return obj;
    const newObj: any = {};
    for (const key in obj) {
        const camelKey = key.replace(/([-_][a-z])/ig, ($1) => $1.toUpperCase().replace("-", "").replace("_", ""));
        newObj[camelKey] = toCamel(obj[key]);
    }
    return newObj;
};

// Helper to convert camelCase to snake_case
const toSnake = (obj: any) => {
    if (!obj) return obj;
    if (Array.isArray(obj)) return obj.map(toSnake);
    if (typeof obj !== "object") return obj;
    const newObj: any = {};
    for (const key in obj) {
        const snakeKey = key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
        newObj[snakeKey] = toSnake(obj[key]);
    }
    return newObj;
};

export const supabaseService = {
    // Mapping helpers for App.tsx consumption
    toCamel,
    toSnake,

    // Studios
    async getStudios() {
        const { data, error } = await supabase.from("studios").select("*");
        if (error) throw error;
        return toCamel(data) as Studio[];
    },

    async createStudio(studio: Omit<Studio, "id">) {
        const { data, error } = await supabase.from("studios").insert(toSnake(studio)).select().single();
        if (error) throw error;
        return toCamel(data) as Studio;
    },

    async updateStudio(id: string, updates: Partial<Studio>) {
        const { data, error } = await supabase.from("studios").update(toSnake(updates)).eq("id", id).select().single();
        if (error) throw error;
        return toCamel(data) as Studio;
    },

    // Leads
    async getLeads() {
        const { data, error } = await supabase.from("leads").select("*").order("date_created", { ascending: false });
        if (error) throw error;
        return toCamel(data) as Lead[];
    },

    async createLead(lead: Omit<Lead, "id">) {
        const { data, error } = await supabase.from("leads").insert(toSnake(lead)).select().single();
        if (error) throw error;
        return toCamel(data) as Lead;
    },

    async updateLead(id: string, updates: Partial<Lead>) {
        const { data, error } = await supabase.from("leads").update(toSnake(updates)).eq("id", id).select().single();
        if (error) throw error;
        return toCamel(data) as Lead;
    },

    async deleteLead(id: string) {
        const { error } = await supabase.from("leads").delete().eq("id", id);
        if (error) throw error;
    },

    // Events
    async getEvents() {
        const { data, error } = await supabase.from("events").select("*").order("date", { ascending: false });
        if (error) throw error;
        return toCamel(data) as Event[];
    },

    async createEvent(event: Omit<Event, "id">) {
        const { data, error } = await supabase.from("events").insert(toSnake(event)).select().single();
        if (error) throw error;
        return toCamel(data) as Event;
    },

    async updateEvent(id: string, updates: Partial<Event>) {
        const { data, error } = await supabase.from("events").update(toSnake(updates)).eq("id", id).select().single();
        if (error) throw error;
        return toCamel(data) as Event;
    },

    async deleteEvent(id: string) {
        const { error } = await supabase.from("events").delete().eq("id", id);
        if (error) throw error;
    },

    // Media Files
    async getMediaFiles(eventId?: string) {
        let query = supabase.from("media_files").select("*");
        if (eventId) query = query.eq("event_id", eventId);
        const { data, error } = await query;
        if (error) throw error;
        return toCamel(data) as MediaFile[];
    },

    async uploadMediaFile(file: Omit<MediaFile, "id">) {
        const { data, error } = await supabase.from("media_files").insert(toSnake(file)).select().single();
        if (error) throw error;
        return toCamel(data) as MediaFile;
    },

    async deleteMediaFile(id: string) {
        const { error } = await supabase.from("media_files").delete().eq("id", id);
        if (error) throw error;
    },

    // Payments
    async getPayments() {
        const { data, error } = await supabase.from("payments").select("*");
        if (error) throw error;
        return toCamel(data) as Payment[];
    },

    async createPayment(payment: Omit<Payment, "id">) {
        const { data, error } = await supabase.from("payments").insert(toSnake(payment)).select().single();
        if (error) throw error;
        return toCamel(data) as Payment;
    },

    async updatePayment(id: string, updates: Partial<Payment>) {
        const { data, error } = await supabase.from("payments").update(toSnake(updates)).eq("id", id).select().single();
        if (error) throw error;
        return toCamel(data) as Payment;
    },

    // Profiles & Role Management
    async getProfile(userId: string) {
        const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single();
        if (error) return null;
        return toCamel(data);
    },

    async createProfile(profile: { id: string, email: string, role: Role, fullName: string }) {
        const { data, error } = await supabase.from("profiles").insert({
            id: profile.id,
            email: profile.email,
            role: profile.role,
            full_name: profile.fullName
        }).select().single();
        if (error) throw error;
        return toCamel(data);
    }
};
