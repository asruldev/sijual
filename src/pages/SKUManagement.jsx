import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import {
  Table,
  Button,
  Space,
  Input,
  Modal,
  Form,
  message,
  Popconfirm,
  Card,
  Tag,
  Alert,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CopyOutlined,
} from '@ant-design/icons'
import { getProducts, updateProduct } from '../services/adminApi'

const SKUManagement = () => {
  const [form] = Form.useForm()
  const [searchText, setSearchText] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingSKU, setEditingSKU] = useState(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['products', searchText, currentPage, pageSize],
    () => getProducts({ 
      search: searchText, 
      page: currentPage,
      limit: pageSize
    }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    }))
  )

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchText])

  const updateMutation = useMutation(
    ({ id, data }) => updateProduct(id, data),
    {
      onSuccess: () => {
        message.success('SKU berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingSKU(null)
        form.resetFields()
        queryClient.invalidateQueries('products')
      },
      onError: (error) => {
        const errorMsg = error.response?.data?.message || error.response?.data?.errors?.[0]?.message || 'Gagal memperbarui SKU!'
        message.error(errorMsg)
      },
    }
  )

  const handleEdit = (record) => {
    setEditingSKU(record)
    setIsModalVisible(true)
    form.setFieldsValue({
      sku_id: record.sku_id,
      name: record.name,
    })
  }

  const handleGenerateSKU = () => {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 1000)
    const newSKU = `SKU-${timestamp}-${random}`
    form.setFieldsValue({ sku_id: newSKU })
    message.success('SKU baru telah di-generate!')
  }

  const handleCopySKU = (sku) => {
    navigator.clipboard.writeText(sku)
    message.success('SKU berhasil di-copy!')
  }

  const handleDuplicate = (record) => {
    const timestamp = Date.now()
    const newSKU = `${record.sku_id}-COPY-${timestamp}`
    form.setFieldsValue({
      sku_id: newSKU,
      name: `${record.name} (Copy)`,
    })
    setIsModalVisible(true)
    setEditingSKU(null)
  }

  const columns = [
    {
      title: 'SKU ID',
      dataIndex: 'sku_id',
      key: 'sku_id',
      width: 200,
      render: (sku) => (
        <Space>
          <span>{sku}</span>
          <Button
            type="text"
            size="small"
            icon={<CopyOutlined />}
            onClick={() => handleCopySKU(sku)}
          />
        </Space>
      ),
    },
    {
      title: 'Nama Produk',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: 'Harga',
      dataIndex: 'price',
      key: 'price',
      render: (price) => price ? `Rp ${Number(price).toLocaleString('id-ID')}` : '-',
    },
    {
      title: 'Stok',
      dataIndex: 'stock',
      key: 'stock',
      render: (stock) => (
        <Tag color={stock <= 10 ? 'red' : stock <= 50 ? 'orange' : 'green'}>
          {stock || 0}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = {
          active: 'green',
          inactive: 'default',
          draft: 'orange',
        }
        return <Tag color={colors[status]}>{status}</Tag>
      },
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>Manajemen SKU</h1>
        <Space>
          <Input
            placeholder="Cari SKU atau produk..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 300 }}
            allowClear
          />
        </Space>
      </div>

      <Alert
        message="Manajemen SKU"
        description="Kelola SKU (Stock Keeping Unit) untuk semua produk. SKU digunakan untuk identifikasi unik setiap produk."
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />

      <Card>
        <Table
          columns={columns}
          dataSource={Array.isArray(data?.data) ? data.data : []}
          rowKey="id"
          loading={isLoading}
          scroll={{ x: 1000 }}
          pagination={{
            total: data?.pagination?.total || data?.meta?.total || 0,
            pageSize: pageSize,
            current: currentPage,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} dari ${total} SKU`,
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
      </Card>

      <Modal
        title={editingSKU ? 'Edit SKU' : 'Buat SKU Baru'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false)
          setEditingSKU(null)
          form.resetFields()
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => {
            if (editingSKU) {
              updateMutation.mutate({
                id: editingSKU.id,
                data: {
                  sku_id: values.sku_id,
                  name: values.name
                }
              })
            } else {
              message.info('Untuk membuat produk baru, gunakan halaman Products')
              setIsModalVisible(false)
              form.resetFields()
            }
          }}
        >
          <Form.Item
            name="sku_id"
            label="SKU ID"
            rules={[{ required: true, message: 'SKU ID harus diisi!' }]}
          >
            <Input
              placeholder="Contoh: SKU-001"
              suffix={
                <Button
                  type="link"
                  onClick={handleGenerateSKU}
                  size="small"
                >
                  Generate
                </Button>
              }
            />
          </Form.Item>

          <Form.Item
            name="name"
            label="Nama Produk"
            rules={[{ required: true, message: 'Nama produk harus diisi!' }]}
          >
            <Input placeholder="Nama produk" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button 
                type="primary" 
                htmlType="submit"
                loading={updateMutation.isLoading}
              >
                {editingSKU ? 'Perbarui' : 'Simpan'}
              </Button>
              <Button onClick={() => {
                setIsModalVisible(false)
                setEditingSKU(null)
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

export default SKUManagement

