import { nanoid } from '@/api/id';
import { RepairStatus } from '@/constants/repair';
import type { Repair, RepairDraft } from '@/models/repair';
import { STORAGE_KEYS, readCollection, writeCollection } from '@/utils/storage';

export async function getRepairs(): Promise<Repair[]> {
    return readCollection<Repair[]>(STORAGE_KEYS.repairs, []);
}

export async function getRepairsByRoom(roomId: string): Promise<Repair[]> {
    const repairs = await getRepairs();
    return repairs.filter((repair) => repair.room_id === roomId);
}

export async function getActiveRepairByRoom(roomId: string): Promise<Repair | null> {
    const repairs = await getRepairs();
    const activeStatuses = [RepairStatus.PENDING, RepairStatus.PROCESSING];
    return (
        repairs.find(
            (repair) => repair.room_id === roomId && activeStatuses.includes(repair.status),
        ) ?? null
    );
}

export async function createRepair(draft: RepairDraft, roomName: string, reporterName: string): Promise<Repair> {
    const repairs = await getRepairs();
    const nextRepair: Repair = {
        id: draft.id ?? nanoid('repair'),
        room_id: draft.room_id,
        room_name: roomName,
        reporter_id: draft.reporter_id,
        reporter_name: reporterName,
        title: draft.title,
        description: draft.description,
        equipment: draft.equipment,
        priority: draft.priority,
        status: RepairStatus.PENDING,
        created_at: new Date().toISOString(),
    };
    await writeCollection(STORAGE_KEYS.repairs, [nextRepair, ...repairs]);
    return nextRepair;
}

export async function updateRepairStatus(
    repairId: string,
    status: RepairStatus,
    resolvedBy?: string,
    resolution?: string,
): Promise<Repair[]> {
    const repairs = await getRepairs();
    const nextRepairs = repairs.map((repair) => {
        if (repair.id !== repairId) return repair;
        const update: Partial<Repair> = { status };
        if (status === RepairStatus.RESOLVED) {
            update.resolved_at = new Date().toISOString();
            update.resolved_by = resolvedBy;
            update.resolution = resolution;
        }
        return { ...repair, ...update };
    });
    return writeCollection(STORAGE_KEYS.repairs, nextRepairs);
}

export async function getRepairsByStatus(status: RepairStatus): Promise<Repair[]> {
    const repairs = await getRepairs();
    return repairs.filter((repair) => repair.status === status);
}
