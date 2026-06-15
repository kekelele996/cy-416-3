import { Button, Drawer, Modal, Space, Table, Tabs, Tag, Typography, Form, Input, Select } from 'antd';
import { useState } from 'react';
import { EquipmentTag } from '@/components/common/EquipmentTag';
import { RoomForm } from '@/components/common/RoomForm';
import { RepairPriority, RepairStatus } from '@/constants/repair';
import { RoomStatus } from '@/constants/room';
import { useAuth } from '@/hooks/useAuth';
import type { Repair } from '@/models/repair';
import type { Room } from '@/models/room';
import { useRepairStore } from '@/stores/repairStore';
import { useRoomStore } from '@/stores/roomStore';
import {
  formatCapacity,
  formatDateTime,
  formatRepairPriority,
  formatRepairStatus,
  formatRoomStatus,
  getRepairPriorityColor,
  getRepairStatusColor,
  getRoomStatusColor,
} from '@/utils/formatters';

export function AdminRooms() {
  const rooms = useRoomStore((state) => state.rooms);
  const roomLoading = useRoomStore((state) => state.loading);
  const saveRoom = useRoomStore((state) => state.saveRoom);
  const setRoomStatus = useRoomStore((state) => state.setRoomStatus);
  const repairs = useRepairStore((state) => state.repairs);
  const repairLoading = useRepairStore((state) => state.loading);
  const processRepair = useRepairStore((state) => state.processRepair);
  const resolveRepair = useRepairStore((state) => state.resolveRepair);
  const cancelRepair = useRepairStore((state) => state.cancelRepair);
  const { currentUser } = useAuth();
  const [editingRoom, setEditingRoom] = useState<Room | undefined>();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [resolvingRepair, setResolvingRepair] = useState<Repair | null>(null);
  const [resolveForm] = Form.useForm();

  const handleResolve = (repair: Repair) => {
    setResolvingRepair(repair);
    setResolveModalOpen(true);
    resolveForm.resetFields();
  };

  const handleResolveSubmit = async () => {
    try {
      const values = await resolveForm.validateFields();
      if (resolvingRepair && currentUser) {
        await resolveRepair(resolvingRepair.id, currentUser.id, values.resolution);
        setResolveModalOpen(false);
        setResolvingRepair(null);
      }
    } catch (error) {
      // 表单验证失败
    }
  };

  const roomColumns = [
    {
      title: '会议室',
      key: 'room',
      render: (_: unknown, record: Room) => (
        <div>
          <Typography.Text strong>{record.name}</Typography.Text>
          <div className="text-xs text-[var(--rf-muted)]">
            {record.floor} · {formatCapacity(record.capacity)}
          </div>
        </div>
      ),
    },
    {
      title: '设备',
      dataIndex: 'equipment',
      key: 'equipment',
      render: (equipment: Room['equipment']) => (
        <Space size={[4, 4]} wrap>
          {equipment.map((item) => (
            <EquipmentTag equipment={item} key={item} />
          ))}
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: RoomStatus) => <Tag color={getRoomStatusColor(status)}>{formatRoomStatus(status)}</Tag>,
    },
    {
      title: '开放时间',
      key: 'open',
      render: (_: unknown, record: Room) => `${record.open_time} - ${record.close_time}`,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: Room) => (
        <Space wrap>
          <Button
            size="small"
            onClick={() => {
              setEditingRoom(record);
              setDrawerOpen(true);
            }}
          >
            编辑
          </Button>
          <Button
            size="small"
            onClick={() =>
              setRoomStatus(
                record.id,
                record.status === RoomStatus.MAINTENANCE ? RoomStatus.AVAILABLE : RoomStatus.MAINTENANCE,
              )
            }
          >
            {record.status === RoomStatus.MAINTENANCE ? '恢复可用' : '设为维护'}
          </Button>
          <Button
            size="small"
            danger
            onClick={() =>
              setRoomStatus(
                record.id,
                record.status === RoomStatus.DISABLED ? RoomStatus.AVAILABLE : RoomStatus.DISABLED,
              )
            }
          >
            {record.status === RoomStatus.DISABLED ? '启用' : '停用'}
          </Button>
        </Space>
      ),
    },
  ];

  const repairColumns = [
    {
      title: '会议室',
      dataIndex: 'room_name',
      key: 'room_name',
      render: (text: string) => <Typography.Text strong>{text}</Typography.Text>,
    },
    {
      title: '故障标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: RepairPriority) => (
        <Tag color={getRepairPriorityColor(priority)}>{formatRepairPriority(priority)}</Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: RepairStatus) => (
        <Tag color={getRepairStatusColor(status)}>{formatRepairStatus(status)}</Tag>
      ),
    },
    {
      title: '报修人',
      dataIndex: 'reporter_name',
      key: 'reporter_name',
    },
    {
      title: '提交时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (time: string) => formatDateTime(time),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: Repair) => (
        <Space wrap>
          {record.status === RepairStatus.PENDING && (
            <Button size="small" onClick={() => processRepair(record.id)}>
              开始处理
            </Button>
          )}
          {(record.status === RepairStatus.PENDING || record.status === RepairStatus.PROCESSING) && (
            <Button size="small" type="primary" onClick={() => handleResolve(record)}>
              解决并恢复
            </Button>
          )}
          {(record.status === RepairStatus.PENDING || record.status === RepairStatus.PROCESSING) && (
            <Button size="small" danger onClick={() => cancelRepair(record.id)}>
              取消
            </Button>
          )}
          {record.status === RepairStatus.RESOLVED && record.resolution && (
            <Typography.Text type="secondary" className="text-xs">
              解决方案：{record.resolution}
            </Typography.Text>
          )}
        </Space>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'rooms',
      label: '会议室管理',
      children: (
        <Table
          rowKey="id"
          loading={roomLoading}
          dataSource={rooms}
          pagination={false}
          columns={roomColumns}
        />
      ),
    },
    {
      key: 'repairs',
      label: '报修管理',
      children: (
        <Table
          rowKey="id"
          loading={repairLoading}
          dataSource={repairs}
          pagination={{ pageSize: 10 }}
          columns={repairColumns}
        />
      ),
    },
  ];

  return (
    <div className="page-shell">
      <div className="page-heading">
        <div>
          <Typography.Title level={2} className="!m-0">
            管理后台
          </Typography.Title>
          <Typography.Paragraph className="!m-0 text-[var(--rf-muted)]">
            管理会议室与处理设备报修
          </Typography.Paragraph>
        </div>
        <Button
          type="primary"
          onClick={() => {
            setEditingRoom(undefined);
            setDrawerOpen(true);
          }}
        >
          新增会议室
        </Button>
      </div>

      <section className="surface-panel">
        <Tabs defaultActiveKey="rooms" items={tabItems} />
      </section>

      <Drawer
        width={520}
        title={editingRoom ? `编辑 ${editingRoom.name}` : '新增会议室'}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <RoomForm
          room={editingRoom}
          submitting={roomLoading}
          onSubmit={async (draft) => {
            await saveRoom(draft);
            setDrawerOpen(false);
          }}
          onCancel={() => setDrawerOpen(false)}
        />
      </Drawer>

      <Modal
        title="解决报修"
        open={resolveModalOpen}
        onOk={handleResolveSubmit}
        onCancel={() => {
          setResolveModalOpen(false);
          setResolvingRepair(null);
        }}
        okText="确认解决"
        cancelText="取消"
      >
        {resolvingRepair && (
          <div className="mb-4">
            <Typography.Text type="secondary">
              会议室：{resolvingRepair.room_name}
            </Typography.Text>
            <br />
            <Typography.Text type="secondary">
              故障：{resolvingRepair.title}
            </Typography.Text>
          </div>
        )}
        <Form form={resolveForm} layout="vertical">
          <Form.Item
            name="resolution"
            label="解决方案"
            rules={[{ required: true, message: '请填写解决方案' }]}
          >
            <Input.TextArea rows={4} placeholder="请描述解决方案" maxLength={500} showCount />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
