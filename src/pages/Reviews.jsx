import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import {
  Table,
  Button,
  Space,
  Input,
  Select,
  Tag,
  message,
  Rate,
} from 'antd'
import {
  SearchOutlined,
} from '@ant-design/icons'
import {
  getReviews,
  updateReviewStatus,
  deleteReview,
} from '../services/adminApi'
import dayjs from 'dayjs'

const Reviews = () => {
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['reviews', searchText, statusFilter],
    () => getReviews({ search: searchText, status: statusFilter }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    }))
  )

  const statusMutation = useMutation(
    ({ id, data }) => updateReviewStatus(id, data),
    {
      onSuccess: () => {
        message.success('Status ulasan berhasil diperbarui!')
        queryClient.invalidateQueries('reviews')
      },
    }
  )

  const deleteMutation = useMutation(deleteReview, {
    onSuccess: () => {
      message.success('Ulasan berhasil dihapus!')
      queryClient.invalidateQueries('reviews')
    },
  })

  const handleStatusChange = (id, status) => {
    statusMutation.mutate({ id, data: { status } })
  }

  const handleDelete = (id) => {
    deleteMutation.mutate(id)
  }

  const columns = [
    {
      title: 'Produk',
      dataIndex: ['product', 'name'],
      key: 'product',
    },
    {
      title: 'Pengguna',
      dataIndex: ['user', 'name'],
      key: 'user',
    },
    {
      title: 'Rating',
      dataIndex: 'rate',
      key: 'rate',
      render: (rate) => <Rate disabled defaultValue={rate} />,
    },
    {
      title: 'Ulasan',
      dataIndex: 'content',
      key: 'content',
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => (
        <Select
          value={status}
          onChange={(value) => handleStatusChange(record.id, value)}
          style={{ width: 120 }}
        >
          <Select.Option value="published">Published</Select.Option>
          <Select.Option value="pending">Pending</Select.Option>
          <Select.Option value="hidden">Hidden</Select.Option>
        </Select>
      ),
    },
    {
      title: 'Tanggal',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: 'Aksi',
      key: 'action',
      render: (_, record) => (
        <Button
          type="link"
          danger
          onClick={() => handleDelete(record.id)}
        >
          Hapus
        </Button>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>Ulasan</h1>
        <Space>
          <Input
            placeholder="Cari ulasan..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Select
            placeholder="Filter Status"
            value={statusFilter}
            onChange={setStatusFilter}
            allowClear
            style={{ width: 150 }}
          >
            <Select.Option value="published">Published</Select.Option>
            <Select.Option value="pending">Pending</Select.Option>
            <Select.Option value="hidden">Hidden</Select.Option>
          </Select>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={Array.isArray(data?.data) ? data.data : []}
        rowKey="id"
        loading={isLoading}
        pagination={{
          total: data?.pagination?.total || data?.meta?.total || 0,
          pageSize: data?.pagination?.limit || data?.meta?.limit || 10,
          current: data?.pagination?.page || data?.meta?.page || 1,
        }}
      />
    </div>
  )
}

export default Reviews

