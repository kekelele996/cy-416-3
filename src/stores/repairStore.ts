import { create } from 'zustand';
import {
    createRepair,
    getRepairs,
    updateRepairStatus,
} from '@/api/repairApi';
import { getRooms, updateRoomStatus } from '@/api/roomApi';
import { getBookingsByRoom } from '@/api/bookingApi';
import { REPAIR_MESSAGES } from '@/constants/messages';
import { RepairStatus } from '@/constants/repair';
import { RoomStatus } from '@/constants/room';
import { BookingStatus } from '@/constants/booking';
import type { Repair, RepairDraft } from '@/models/repair';
import { roomflowMessage } from '@/utils/message';
import { useRoomStore } from '@/stores/roomStore';

interface RepairState {
    repairs: Repair[];
    loading: boolean;
    initialize: () => Promise<void>;
    submitRepair: (draft: RepairDraft, roomName: string, reporterName: string) => Promise<boolean>;
    processRepair: (repairId: string) => Promise<void>;
    resolveRepair: (repairId: string, resolvedBy: string, resolution: string) => Promise<void>;
    cancelRepair: (repairId: string) => Promise<void>;
    getActiveRepairForRoom: (roomId: string) => Repair | null;
    getRepairsForRoom: (roomId: string) => Repair[];
}

function notifyBookedUsers(roomId: string, roomName: string): void {
    getBookingsByRoom(roomId).then((bookings) => {
        const upcomingBookings = bookings.filter(
            (booking) => booking.status === BookingStatus.UPCOMING || booking.status === BookingStatus.ONGOING,
        );
        if (upcomingBookings.length > 0) {
            const userNames = [...new Set(upcomingBookings.map((b) => b.user_id))];
            roomflowMessage.warning(
                `${REPAIR_MESSAGES.notifyTitle}：${roomName} 有 ${upcomingBookings.length} 个会议受影响，涉及 ${userNames.length} 位用户`,
            );
        }
    });
}

export const useRepairStore = create<RepairState>((set, get) => ({
    repairs: [],
    loading: false,
    async initialize() {
        set({ loading: true });
        try {
            const repairs = await getRepairs();
            set({ repairs });
        } finally {
            set({ loading: false });
        }
    },
    async submitRepair(draft, roomName, reporterName) {
        set({ loading: true });
        try {
            const saved = await createRepair(draft, roomName, reporterName);
            await updateRoomStatus(draft.room_id, RoomStatus.MAINTENANCE);
            const repairs = await getRepairs();
            const rooms = await getRooms();
            set({ repairs });
            useRoomStore.setState({ rooms });
            notifyBookedUsers(draft.room_id, roomName);
            roomflowMessage.success(REPAIR_MESSAGES.submitSuccess);
            return true;
        } catch (error) {
            roomflowMessage.error(error instanceof Error ? error.message : '报修提交失败');
            return false;
        } finally {
            set({ loading: false });
        }
    },
    async processRepair(repairId) {
        set({ loading: true });
        try {
            const repairs = await updateRepairStatus(repairId, RepairStatus.PROCESSING);
            set({ repairs });
            roomflowMessage.info(REPAIR_MESSAGES.processing);
        } finally {
            set({ loading: false });
        }
    },
    async resolveRepair(repairId, resolvedBy, resolution) {
        set({ loading: true });
        try {
            const repair = get().repairs.find((r) => r.id === repairId);
            if (!repair) return;
            const repairs = await updateRepairStatus(repairId, RepairStatus.RESOLVED, resolvedBy, resolution);
            await updateRoomStatus(repair.room_id, RoomStatus.AVAILABLE);
            const rooms = await getRooms();
            set({ repairs });
            useRoomStore.setState({ rooms });
            roomflowMessage.success(REPAIR_MESSAGES.resolveSuccess);
        } finally {
            set({ loading: false });
        }
    },
    async cancelRepair(repairId) {
        set({ loading: true });
        try {
            const repairs = await updateRepairStatus(repairId, RepairStatus.CANCELLED);
            set({ repairs });
            roomflowMessage.info(REPAIR_MESSAGES.cancel);
        } finally {
            set({ loading: false });
        }
    },
    getActiveRepairForRoom(roomId) {
        const activeStatuses = [RepairStatus.PENDING, RepairStatus.PROCESSING];
        return get().repairs.find(
            (repair) => repair.room_id === roomId && activeStatuses.includes(repair.status),
        ) ?? null;
    },
    getRepairsForRoom(roomId) {
        return get().repairs.filter((repair) => repair.room_id === roomId);
    },
}));
