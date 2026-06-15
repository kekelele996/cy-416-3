export enum RepairStatus {
    PENDING = 'pending',
    PROCESSING = 'processing',
    RESOLVED = 'resolved',
    CANCELLED = 'cancelled',
}

export enum RepairPriority {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high',
    URGENT = 'urgent',
}

export const REPAIR_STATUS_LABELS: Record<RepairStatus, string> = {
    [RepairStatus.PENDING]: '待处理',
    [RepairStatus.PROCESSING]: '处理中',
    [RepairStatus.RESOLVED]: '已解决',
    [RepairStatus.CANCELLED]: '已取消',
};

export const REPAIR_STATUS_COLORS: Record<RepairStatus, string> = {
    [RepairStatus.PENDING]: 'orange',
    [RepairStatus.PROCESSING]: 'blue',
    [RepairStatus.RESOLVED]: 'green',
    [RepairStatus.CANCELLED]: 'default',
};

export const REPAIR_PRIORITY_LABELS: Record<RepairPriority, string> = {
    [RepairPriority.LOW]: '低',
    [RepairPriority.MEDIUM]: '中',
    [RepairPriority.HIGH]: '高',
    [RepairPriority.URGENT]: '紧急',
};

export const REPAIR_PRIORITY_COLORS: Record<RepairPriority, string> = {
    [RepairPriority.LOW]: 'default',
    [RepairPriority.MEDIUM]: 'blue',
    [RepairPriority.HIGH]: 'orange',
    [RepairPriority.URGENT]: 'red',
};
