import { Form, Input, Select, Button, Space } from 'antd';
import { useState } from 'react';
import { RepairPriority } from '@/constants/repair';
import { EQUIPMENT_LABELS, RoomEquipment } from '@/constants/room';
import { FORM_MESSAGES, REPAIR_MESSAGES } from '@/constants/messages';
import type { Room } from '@/models/room';
import type { User } from '@/models/user';
import { useRepairStore } from '@/stores/repairStore';
import {
    formatRepairPriority,
    getRepairPriorityColor,
} from '@/utils/formatters';

interface RepairFormProps {
    room: Room;
    currentUser: User;
    onSuccess?: () => void;
    onCancel?: () => void;
}

export function RepairForm({ room, currentUser, onSuccess, onCancel }: RepairFormProps) {
    const [form] = Form.useForm();
    const submitRepair = useRepairStore((state) => state.submitRepair);
    const loading = useRepairStore((state) => state.loading);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setSubmitting(true);
            const success = await submitRepair(
                {
                    room_id: room.id,
                    reporter_id: currentUser.id,
                    title: values.title,
                    description: values.description,
                    equipment: values.equipment || [],
                    priority: values.priority,
                },
                room.name,
                currentUser.name,
            );
            if (success) {
                onSuccess?.();
            }
        } catch (error) {
            // 表单验证失败
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Form form={form} layout="vertical" className="mt-4">
            <Form.Item
                name="title"
                label="故障标题"
                rules={[{ required: true, message: FORM_MESSAGES.required }]}
            >
                <Input placeholder="请简要描述故障" maxLength={50} showCount />
            </Form.Item>

            <Form.Item
                name="priority"
                label="优先级"
                rules={[{ required: true, message: FORM_MESSAGES.required }]}
                initialValue={RepairPriority.MEDIUM}
            >
                <Select
                    options={Object.values(RepairPriority).map((priority) => ({
                        label: formatRepairPriority(priority),
                        value: priority,
                    }))}
                />
            </Form.Item>

            <Form.Item name="equipment" label="故障设备">
                <Select
                    mode="multiple"
                    placeholder="选择故障设备（可选）"
                    options={room.equipment.map((eq) => ({
                        label: EQUIPMENT_LABELS[eq as RoomEquipment] || eq,
                        value: eq,
                    }))}
                />
            </Form.Item>

            <Form.Item name="description" label="详细描述">
                <Input.TextArea rows={4} placeholder="请详细描述故障情况" maxLength={500} showCount />
            </Form.Item>

            <Form.Item>
                <Space>
                    <Button type="primary" loading={submitting || loading} onClick={handleSubmit}>
                        提交报修
                    </Button>
                    <Button onClick={onCancel}>取消</Button>
                </Space>
            </Form.Item>
        </Form>
    );
}
