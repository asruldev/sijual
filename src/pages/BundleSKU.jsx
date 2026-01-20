import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import {
  Table,
  Button,
  Space,
  Input,
  Modal,
  Form,
  InputNumber,
  Select,
  message,
  Popconfirm,
  Card,
  Tag,
  Alert,
  Divider,
  Row,
  Col,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ShoppingOutlined,
} from '@ant-design/icons'
import { getProducts, getBundles, getBundle, createBundle, updateBundle, deleteBundle } from '../services/adminApi'

const BundleSKU = () => {
  const [form] = Form.useForm()
  const [searchText, setSearchText] = useState('')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingBundle, setEditingBundle] = useState(null)
  const [selectedProducts, setSelectedProducts] = useState([])
  const queryClient = useQueryClient()

  const { data: products } = useQuery(
    ['products', searchText],
    () => getProducts({ search: searchText, limit: 1000 }).then(res => ({
      data: res.data.data || []
    }))
  )

  const { data: bundlesData, isLoading } = useQuery(
    ['bundles'],
    () => getBundles().then(res => ({
      data: res.data.data || [],
      meta: res.data.meta || {}
    }))
  )

  const bundles = bundlesData?.data || []

  const handleAdd = () => {
    setEditingBundle(null)
    setIsModalVisible(true)
    setSelectedProducts([])
    form.resetFields()
    form.setFieldsValue({
      bundle_sku: `BUNDLE-${Date.now()}`,
      discount: 0,
      status: 'active',
    })
  }

  const handleEdit = async (record) => {
    try {
      const bundle = await getBundle(record.id).then(res => res.data.data)
      setEditingBundle(bundle)
      setIsModalVisible(true)
      setSelectedProducts(bundle.products || [])
      form.setFieldsValue({
        bundle_sku: bundle.bundle_sku,
        name: bundle.name,
        bundle_price: bundle.bundle_price,
        discount: bundle.discount,
        status: bundle.status,
      })
    } catch (error) {
      message.error('Gagal memuat data bundle!')
    }
  }

  const deleteMutation = useMutation(
    (id) => deleteBundle(id),
    {
      onSuccess: () => {
        message.success('Bundle berhasil dihapus!')
        queryClient.invalidateQueries('bundles')
      },
      onError: (error) => {
        const errorMsg = error.response?.data?.message || 'Gagal menghapus bundle!'
        message.error(errorMsg)
      },
    }
  )

  const handleDelete = (id) => {
    deleteMutation.mutate(id)
  }

  const handleAddProduct = (productId) => {
    const product = products?.data?.find(p => p.id === productId)
    if (product && !selectedProducts.find(p => p.id === productId)) {
      setSelectedProducts([...selectedProducts, { ...product, quantity: 1 }])
    }
  }

  const handleRemoveProduct = (productId) => {
    setSelectedProducts(selectedProducts.filter(p => p.id !== productId))
  }

  const handleUpdateQuantity = (productId, quantity) => {
    setSelectedProducts(selectedProducts.map(p =>
      p.id === productId ? { ...p, quantity } : p
    ))
  }

  const calculateBundlePrice = () => {
    const total = selectedProducts.reduce((sum, p) => {
      return sum + (Number(p.price) * (p.quantity || 1))
    }, 0)
    return total
  }

  const calculateFinalPrice = () => {
    const bundlePrice = calculateBundlePrice()
    const discount = form.getFieldValue('discount') || 0
    return bundlePrice - (bundlePrice * discount / 100)
  }

  const createMutation = useMutation(
    (data) => createBundle(data),
    {
      onSuccess: () => {
        message.success('Bundle berhasil dibuat!')
        setIsModalVisible(false)
        setEditingBundle(null)
        setSelectedProducts([])
        form.resetFields()
        queryClient.invalidateQueries('bundles')
      },
      onError: (error) => {
        const errorMsg = error.response?.data?.message || error.response?.data?.errors?.[0]?.message || 'Gagal membuat bundle!'
        message.error(errorMsg)
      },
    }
  )

  const updateMutation = useMutation(
    ({ id, data }) => updateBundle(id, data),
    {
      onSuccess: () => {
        message.success('Bundle berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingBundle(null)
        setSelectedProducts([])
        form.resetFields()
        queryClient.invalidateQueries('bundles')
      },
      onError: (error) => {
        const errorMsg = error.response?.data?.message || error.response?.data?.errors?.[0]?.message || 'Gagal memperbarui bundle!'
        message.error(errorMsg)
      },
    }
  )

  const handleSubmit = (values) => {
    if (selectedProducts.length === 0) {
      message.warning('Pilih minimal satu produk untuk bundle!')
      return
    }

    const bundleData = {
      ...values,
      products: selectedProducts.map(p => ({
        id: p.id,
        quantity: p.quantity || 1
      })),
      discount: values.discount || 0,
    }

    if (editingBundle) {
      updateMutation.mutate({
        id: editingBundle.id,
        data: bundleData
      })
    } else {
      createMutation.mutate(bundleData)
    }
  }

  const columns = [
    {
      title: 'Bundle SKU',
      dataIndex: 'bundle_sku',
      key: 'bundle_sku',
      width: 150,
    },
    {
      title: 'Nama Bundle',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: 'Jumlah Produk',
      key: 'products_count',
      render: (_, record) => record.products_count || record.products?.length || 0,
    },
    {
      title: 'Harga Bundle',
      dataIndex: 'bundle_price',
      key: 'bundle_price',
      render: (price) => price ? `Rp ${Number(price).toLocaleString('id-ID')}` : '-',
    },
    {
      title: 'Diskon',
      dataIndex: 'discount',
      key: 'discount',
      render: (discount) => discount ? `${discount}%` : '0%',
    },
    {
      title: 'Harga Final',
      key: 'final_price',
      render: (_, record) => {
        const final = record.bundle_price - (record.bundle_price * (record.discount || 0) / 100)
        return `Rp ${Number(final).toLocaleString('id-ID')}`
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = {
          active: 'green',
          inactive: 'default',
        }
        return <Tag color={colors[status]}>{status}</Tag>
      },
    },
    {
      title: 'Aksi',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            size="small"
          >
            Edit
          </Button>
          <Popconfirm
            title="Hapus bundle ini?"
            onConfirm={() => handleDelete(record.id)}
            okButtonProps={{ loading: deleteMutation.isLoading }}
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
        <h1>Bundle SKU</h1>
        <Space>
          <Input
            placeholder="Cari produk untuk bundle..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 300 }}
            allowClear
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Buat Bundle
          </Button>
        </Space>
      </div>

      <Alert
        message="Bundle SKU"
        description="Buat bundle produk dengan menggabungkan beberapa produk menjadi satu paket dengan harga khusus."
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />

      <Card>
        <Table
          columns={columns}
          dataSource={bundles}
          rowKey="id"
          loading={isLoading}
          pagination={{
            total: bundlesData?.meta?.total || 0,
            pageSize: bundlesData?.meta?.limit || 10,
            current: bundlesData?.meta?.page || 1,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} bundle`,
          }}
        />
      </Card>

      <Modal
        title={editingBundle ? 'Edit Bundle' : 'Buat Bundle Baru'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false)
          setEditingBundle(null)
          setSelectedProducts([])
          form.resetFields()
        }}
        footer={null}
        width={900}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="bundle_sku"
                label="Bundle SKU"
                rules={[{ required: true, message: 'Bundle SKU harus diisi!' }]}
              >
                <Input placeholder="BUNDLE-001" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true }]}
              >
                <Select>
                  <Select.Option value="active">Active</Select.Option>
                  <Select.Option value="inactive">Inactive</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="name"
            label="Nama Bundle"
            rules={[{ required: true, message: 'Nama bundle harus diisi!' }]}
          >
            <Input placeholder="Nama bundle produk" />
          </Form.Item>

          <Divider>Pilih Produk</Divider>

          <Form.Item label="Tambah Produk ke Bundle">
            <Select
              showSearch
              placeholder="Pilih produk"
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={products?.data?.map(p => ({
                value: p.id,
                label: `${p.sku_id} - ${p.name}`,
              })) || []}
              onSelect={handleAddProduct}
              style={{ width: '100%' }}
            />
          </Form.Item>

          {selectedProducts.length > 0 && (
            <>
              <Divider>Produk dalam Bundle</Divider>
              <Table
                dataSource={selectedProducts}
                rowKey="id"
                pagination={false}
                size="small"
                columns={[
                  {
                    title: 'SKU',
                    dataIndex: 'sku_id',
                    key: 'sku_id',
                  },
                  {
                    title: 'Nama',
                    dataIndex: 'name',
                    key: 'name',
                    ellipsis: true,
                  },
                  {
                    title: 'Harga',
                    dataIndex: 'price',
                    key: 'price',
                    render: (price) => `Rp ${Number(price).toLocaleString('id-ID')}`,
                  },
                  {
                    title: 'Quantity',
                    key: 'quantity',
                    render: (_, record) => (
                      <InputNumber
                        min={1}
                        value={record.quantity || 1}
                        onChange={(value) => handleUpdateQuantity(record.id, value)}
                        style={{ width: 80 }}
                      />
                    ),
                  },
                  {
                    title: 'Subtotal',
                    key: 'subtotal',
                    render: (_, record) => {
                      const subtotal = Number(record.price) * (record.quantity || 1)
                      return `Rp ${subtotal.toLocaleString('id-ID')}`
                    },
                  },
                  {
                    title: 'Aksi',
                    key: 'action',
                    render: (_, record) => (
                      <Button
                        type="link"
                        danger
                        onClick={() => handleRemoveProduct(record.id)}
                      >
                        Hapus
                      </Button>
                    ),
                  },
                ]}
              />
            </>
          )}

          <Divider>Harga Bundle</Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Total Harga">
                <Input
                  value={`Rp ${calculateBundlePrice().toLocaleString('id-ID')}`}
                  disabled
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="discount"
                label="Diskon (%)"
              >
                <InputNumber
                  min={0}
                  max={100}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value}%`}
                  parser={(value) => value.replace('%', '')}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Harga Final">
            <Input
              value={`Rp ${calculateFinalPrice().toLocaleString('id-ID')}`}
              disabled
              style={{ fontWeight: 'bold', fontSize: '16px' }}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button 
                type="primary" 
                htmlType="submit"
                loading={createMutation.isLoading || updateMutation.isLoading}
              >
                {editingBundle ? 'Perbarui' : 'Simpan'}
              </Button>
              <Button onClick={() => {
                setIsModalVisible(false)
                setEditingBundle(null)
                setSelectedProducts([])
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

export default BundleSKU

