import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import {
  Table,
  Button,
  Space,
  Input,
  Modal,
  Form,
  DatePicker,
  Tag,
  message,
  Popconfirm,
  InputNumber,
  Select,
  Switch,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  TagOutlined,
} from '@ant-design/icons'
import {
  getVouchers,
  getVoucher,
  createVoucher,
  updateVoucher,
  deleteVoucher,
  updateVoucherStatus,
} from '../services/adminApi'
import dayjs from 'dayjs'

const { Option } = Select

const Vouchers = () => {
  const [form] = Form.useForm()
  const [searchText, setSearchText] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [statusFilter, setStatusFilter] = useState('')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingVoucher, setEditingVoucher] = useState(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['vouchers', searchText, statusFilter, currentPage, pageSize],
    () => getVouchers({ 
      search: searchText || undefined,
      status: statusFilter || undefined,
      page: currentPage,
      limit: pageSize,
    }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    }))
  )

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchText, statusFilter])

  const createMutation = useMutation(createVoucher, {
    onSuccess: () => {
      message.success('Voucher berhasil dibuat!')
      setIsModalVisible(false)
      form.resetFields()
      queryClient.invalidateQueries('vouchers')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal membuat voucher!')
    },
  })

  const updateMutation = useMutation(
    ({ id, data }) => updateVoucher(id, data),
    {
      onSuccess: () => {
        message.success('Voucher berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingVoucher(null)
        form.resetFields()
        queryClient.invalidateQueries('vouchers')
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal memperbarui voucher!')
      },
    }
  )

  const deleteMutation = useMutation(deleteVoucher, {
    onSuccess: () => {
      message.success('Voucher berhasil dihapus!')
      queryClient.invalidateQueries('vouchers')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal menghapus voucher!')
    },
  })

  const statusMutation = useMutation(
    ({ id, status }) => updateVoucherStatus(id, { status }),
    {
      onSuccess: () => {
        message.success('Status voucher berhasil diperbarui!')
        queryClient.invalidateQueries('vouchers')
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal memperbarui status!')
      },
    }
  )

  const handleAdd = () => {
    setEditingVoucher(null)
    setIsModalVisible(true)
    form.resetFields()
    form.setFieldsValue({
      type: 'percentage',
      status: 'active',
      minimum_purchase: 0,
    })
  }

  const handleEdit = (record) => {
    setEditingVoucher(record)
    setIsModalVisible(true)
    form.setFieldsValue({
      ...record,
      start_date: record.start_date ? dayjs(record.start_date) : null,
      end_date: record.end_date ? dayjs(record.end_date) : null,
    })
  }

  const handleDelete = (id) => {
    deleteMutation.mutate(id)
  }

  const handleStatusChange = (id, status) => {
    statusMutation.mutate({ id, status })
  }

  const handleSubmit = (values) => {
    const data = {
      ...values,
      start_date: values.start_date?.toISOString() || null,
      end_date: values.end_date?.toISOString() || null,
      minimum_purchase: values.minimum_purchase || 0,
      maximum_discount: values.maximum_discount || null,
      usage_limit: values.usage_limit || null,
      usage_limit_per_user: values.usage_limit_per_user || null,
    }
    if (editingVoucher) {
      updateMutation.mutate({ id: editingVoucher.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      active: 'green',
      inactive: 'orange',
      expired: 'red',
    }
    return colors[status] || 'default'
  }

  const formatCurrency = (value) => {
    return `Rp ${Number(value).toLocaleString('id-ID')}`
  }

  const columns = [
    {
      title: 'Kode Voucher',
      dataIndex: 'code',
      key: 'code',
      width: 150,
      render: (code) => <Tag icon={<TagOutlined />} color="blue">{code}</Tag>,
    },
    {
      title: 'Tipe',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type) => (
        <Tag color={type === 'percentage' ? 'cyan' : 'purple'}>
          {type === 'percentage' ? 'Persentase' : 'Fixed'}
        </Tag>
      ),
    },
    {
      title: 'Nilai',
      key: 'value',
      width: 150,
      render: (_, record) => {
        if (record.type === 'percentage') {
          return `${record.value}%${record.maximum_discount ? ` (Max: ${formatCurrency(record.maximum_discount)})` : ''}`
        }
        return formatCurrency(record.value)
      },
    },
    {
      title: 'Min. Pembelian',
      dataIndex: 'minimum_purchase',
      key: 'minimum_purchase',
      width: 150,
      render: (value) => value > 0 ? formatCurrency(value) : '-',
    },
    {
      title: 'Batas Penggunaan',
      key: 'usage_limit',
      width: 150,
      render: (_, record) => {
        if (record.usage_limit) {
          return `${record.actual_usage_count || record.usage_count || 0} / ${record.usage_limit}`
        }
        return 'Tidak terbatas'
      },
    },
    {
      title: 'Per User',
      dataIndex: 'usage_limit_per_user',
      key: 'usage_limit_per_user',
      width: 100,
      align: 'center',
      render: (value) => value || '-',
    },
    {
      title: 'Tanggal Mulai',
      dataIndex: 'start_date',
      key: 'start_date',
      width: 150,
      render: (date) => date ? dayjs(date).format('DD/MM/YYYY') : '-',
    },
    {
      title: 'Tanggal Berakhir',
      dataIndex: 'end_date',
      key: 'end_date',
      width: 150,
      render: (date) => date ? dayjs(date).format('DD/MM/YYYY') : '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status, record) => (
        <Tag color={getStatusColor(status)}>
          {status === 'active' ? 'Aktif' : status === 'inactive' ? 'Nonaktif' : 'Kedaluwarsa'}
        </Tag>
      ),
    },
    {
      title: 'Aksi',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            size="small"
          >
            Edit
          </Button>
          <Popconfirm
            title="Hapus voucher ini?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" danger icon={<DeleteOutlined />} size="small">
              Hapus
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>Voucher</h1>
        <Space>
          <Input
            placeholder="Cari voucher..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
            allowClear
          />
          <Select
            placeholder="Filter Status"
            value={statusFilter}
            onChange={setStatusFilter}
            allowClear
            style={{ width: 150 }}
          >
            <Option value="active">Aktif</Option>
            <Option value="inactive">Nonaktif</Option>
            <Option value="expired">Kedaluwarsa</Option>
          </Select>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Tambah Voucher
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={Array.isArray(data?.data) ? data.data : []}
        rowKey="id"
        loading={isLoading}
        scroll={{ x: 1400 }}
        pagination={{
          total: data?.pagination?.total || data?.meta?.total || 0,
          pageSize: pageSize,
          current: currentPage,
          showSizeChanger: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} dari ${total} voucher`,
          pageSizeOptions: ['10', '20', '50', '100'],
          onChange: (page, size) => {
            setCurrentPage(page)
            setPageSize(size)
          },
          onShowSizeChange: (current, size) => {
            setCurrentPage(1)
            setPageSize(size)
          },
        }}
      />

      <Modal
        title={editingVoucher ? 'Edit Voucher' : 'Tambah Voucher'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false)
          setEditingVoucher(null)
          form.resetFields()
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="code"
            label="Kode Voucher"
            rules={[{ required: true, message: 'Kode voucher harus diisi!' }]}
          >
            <Input placeholder="Contoh: DISKON1000" />
          </Form.Item>

          <Form.Item
            name="type"
            label="Tipe Diskon"
            rules={[{ required: true, message: 'Tipe diskon harus dipilih!' }]}
          >
            <Select>
              <Option value="percentage">Persentase (%)</Option>
              <Option value="fixed">Fixed (Rp)</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="value"
            label="Nilai Diskon"
            rules={[{ required: true, message: 'Nilai diskon harus diisi!' }]}
          >
            <InputNumber
              min={0}
              style={{ width: '100%' }}
              formatter={(value) => {
                const type = form.getFieldValue('type')
                return type === 'percentage' ? `${value}%` : `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
              }}
              parser={(value) => {
                const type = form.getFieldValue('type')
                return type === 'percentage' 
                  ? value.replace('%', '') 
                  : value.replace(/Rp\s?|(,*)/g, '')
              }}
              placeholder={form.getFieldValue('type') === 'percentage' ? '10' : '10000'}
            />
          </Form.Item>

          <Form.Item
            name="minimum_purchase"
            label="Minimum Pembelian"
          >
            <InputNumber
              min={0}
              style={{ width: '100%' }}
              formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value.replace(/Rp\s?|(,*)/g, '')}
              placeholder="0 (tidak ada minimum)"
            />
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => prevValues.type !== currentValues.type}
          >
            {({ getFieldValue }) =>
              getFieldValue('type') === 'percentage' ? (
                <Form.Item
                  name="maximum_discount"
                  label="Maksimum Diskon (Opsional)"
                >
                  <InputNumber
                    min={0}
                    style={{ width: '100%' }}
                    formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value.replace(/Rp\s?|(,*)/g, '')}
                    placeholder="Tidak ada batas maksimum"
                  />
                </Form.Item>
              ) : null
            }
          </Form.Item>

          <Form.Item
            name="usage_limit"
            label="Batas Penggunaan Total (Opsional)"
          >
            <InputNumber
              min={1}
              style={{ width: '100%' }}
              placeholder="Tidak terbatas"
            />
          </Form.Item>

          <Form.Item
            name="usage_limit_per_user"
            label="Batas Penggunaan Per User (Opsional)"
          >
            <InputNumber
              min={1}
              style={{ width: '100%' }}
              placeholder="Tidak terbatas"
            />
          </Form.Item>

          <Form.Item
            name="start_date"
            label="Tanggal Mulai (Opsional)"
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="end_date"
            label="Tanggal Berakhir (Opsional)"
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            valuePropName="checked"
            getValueFromEvent={(checked) => checked ? 'active' : 'inactive'}
            getValueProps={(value) => ({ checked: value === 'active' })}
          >
            <Switch checkedChildren="Aktif" unCheckedChildren="Nonaktif" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isLoading || updateMutation.isLoading}>
                {editingVoucher ? 'Perbarui' : 'Simpan'}
              </Button>
              <Button onClick={() => {
                setIsModalVisible(false)
                form.resetFields()
              }}>
                Batal
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Vouchers

