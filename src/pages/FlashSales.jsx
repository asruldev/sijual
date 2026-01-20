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
  Checkbox,
  InputNumber,
  Card,
  Divider,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ThunderboltOutlined,
  ShoppingOutlined,
} from '@ant-design/icons'
import {
  getFlashSales,
  getFlashSale,
  createFlashSale,
  updateFlashSale,
  deleteFlashSale,
  activateFlashSale,
  deactivateFlashSale,
  getProducts,
  bulkAddFlashSaleProducts,
  removeFlashSaleProduct,
} from '../services/adminApi'
import dayjs from 'dayjs'

const FlashSales = () => {
  const [form] = Form.useForm()
  const [productForm] = Form.useForm()
  const [searchText, setSearchText] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isProductModalVisible, setIsProductModalVisible] = useState(false)
  const [editingFlashSale, setEditingFlashSale] = useState(null)
  const [selectedProducts, setSelectedProducts] = useState([])
  const [selectedProductIds, setSelectedProductIds] = useState([])
  const [productSearchText, setProductSearchText] = useState('')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['flashSales', searchText, currentPage, pageSize],
    () => getFlashSales({ 
      search: searchText || undefined,
      page: currentPage,
      limit: pageSize,
    }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    }))
  )

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchText])

  const { data: productsData, isLoading: productsLoading } = useQuery(
    ['products', productSearchText],
    () => getProducts({ 
      search: productSearchText || undefined,
      status: 'active',
      limit: 1000 
    }).then(res => ({
      data: res.data.data || [],
    })),
    { enabled: isProductModalVisible }
  )

  const { data: flashSaleDetail } = useQuery(
    ['flashSale', editingFlashSale?.id],
    () => getFlashSale(editingFlashSale?.id).then(res => res.data.data),
    { enabled: !!editingFlashSale?.id && isProductModalVisible }
  )

  const createMutation = useMutation(createFlashSale, {
    onSuccess: () => {
      message.success('Flash sale berhasil dibuat!')
      setIsModalVisible(false)
      form.resetFields()
      queryClient.invalidateQueries('flashSales')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal membuat flash sale!')
    },
  })

  const updateMutation = useMutation(
    ({ id, data }) => updateFlashSale(id, data),
    {
      onSuccess: () => {
        message.success('Flash sale berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingFlashSale(null)
        form.resetFields()
        queryClient.invalidateQueries('flashSales')
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal memperbarui flash sale!')
      },
    }
  )

  const deleteMutation = useMutation(deleteFlashSale, {
    onSuccess: () => {
      message.success('Flash sale berhasil dihapus!')
      queryClient.invalidateQueries('flashSales')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal menghapus flash sale!')
    },
  })

  const activateMutation = useMutation(activateFlashSale, {
    onSuccess: () => {
      message.success('Flash sale berhasil diaktifkan!')
      queryClient.invalidateQueries('flashSales')
    },
  })

  const deactivateMutation = useMutation(deactivateFlashSale, {
    onSuccess: () => {
      message.success('Flash sale berhasil dinonaktifkan!')
      queryClient.invalidateQueries('flashSales')
    },
  })

  const bulkAddProductsMutation = useMutation(
    ({ id, data }) => bulkAddFlashSaleProducts(id, data),
    {
      onSuccess: () => {
        message.success('Produk berhasil ditambahkan ke flash sale!')
        setIsProductModalVisible(false)
        setSelectedProducts([])
        setSelectedProductIds([])
        productForm.resetFields()
        queryClient.invalidateQueries('flashSales')
        queryClient.invalidateQueries(['flashSale', editingFlashSale?.id])
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal menambahkan produk!')
      },
    }
  )

  const removeProductMutation = useMutation(
    ({ flashSaleId, productId }) => removeFlashSaleProduct(flashSaleId, productId),
    {
      onSuccess: () => {
        message.success('Produk berhasil dihapus dari flash sale!')
        queryClient.invalidateQueries('flashSales')
        queryClient.invalidateQueries(['flashSale', editingFlashSale?.id])
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal menghapus produk!')
      },
    }
  )

  const handleAdd = () => {
    setEditingFlashSale(null)
    setIsModalVisible(true)
    form.resetFields()
  }

  const handleEdit = (record) => {
    setEditingFlashSale(record)
    setIsModalVisible(true)
    form.setFieldsValue({
      ...record,
      start_time: record.start_time ? dayjs(record.start_time) : null,
      end_time: record.end_time ? dayjs(record.end_time) : null,
    })
  }

  const handleDelete = (id) => {
    deleteMutation.mutate(id)
  }

  const handleActivate = (id) => {
    activateMutation.mutate(id)
  }

  const handleDeactivate = (id) => {
    deactivateMutation.mutate(id)
  }

  const handleManageProducts = async (record) => {
    setEditingFlashSale(record)
    setIsProductModalVisible(true)
    try {
      const flashSale = await getFlashSale(record.id).then(res => res.data.data)
      const existingProductIds = (flashSale.products || []).map(p => p.product_id)
      setSelectedProductIds(existingProductIds)
    } catch (error) {
      message.error('Gagal memuat data produk flash sale!')
    }
  }

  const handleProductCheckboxChange = (productId, checked) => {
    if (checked) {
      setSelectedProductIds([...selectedProductIds, productId])
      const product = productsData?.data?.find(p => p.id === productId)
      if (product) {
        const existingProduct = selectedProducts.find(p => p.product_id === productId)
        if (!existingProduct) {
          setSelectedProducts([...selectedProducts, {
            product_id: productId,
            original_price: product.price,
            flash_sale_price: product.price,
            stock: 0,
            max_purchase_qty: null,
          }])
        }
      }
    } else {
      setSelectedProductIds(selectedProductIds.filter(id => id !== productId))
      setSelectedProducts(selectedProducts.filter(p => p.product_id !== productId))
    }
  }

  const handleUpdateProductPrice = (productId, field, value) => {
    setSelectedProducts(selectedProducts.map(p => 
      p.product_id === productId ? { ...p, [field]: value } : p
    ))
  }

  const handleSubmitProducts = () => {
    if (selectedProducts.length === 0) {
      message.warning('Pilih minimal satu produk!')
      return
    }

    const productsToAdd = selectedProducts.filter(p => selectedProductIds.includes(p.product_id))
    
    // Validate flash_sale_price
    const invalidProducts = productsToAdd.filter(p => !p.flash_sale_price || p.flash_sale_price <= 0)
    if (invalidProducts.length > 0) {
      message.error('Semua produk harus memiliki harga flash sale yang valid!')
      return
    }

    bulkAddProductsMutation.mutate({
      id: editingFlashSale.id,
      data: { products: productsToAdd }
    })
  }

  const handleRemoveProduct = (productId) => {
    removeProductMutation.mutate({
      flashSaleId: editingFlashSale.id,
      productId: productId
    })
  }

  const handleSubmit = (values) => {
    const data = {
      ...values,
      start_time: values.start_time?.toISOString(),
      end_time: values.end_time?.toISOString(),
    }
    if (editingFlashSale) {
      updateMutation.mutate({ id: editingFlashSale.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      active: 'green',
      expired: 'red',
      draft: 'orange',
      scheduled: 'blue',
    }
    return colors[status] || 'default'
  }

  const columns = [
    {
      title: 'Nama',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      width: 200,
    },
    {
      title: 'Waktu Mulai',
      dataIndex: 'start_time',
      key: 'start_time',
      width: 160,
      render: (date) => date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '-',
    },
    {
      title: 'Waktu Selesai',
      dataIndex: 'end_time',
      key: 'end_time',
      width: 160,
      render: (date) => date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status?.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Jumlah Produk',
      key: 'products_count',
      align: 'center',
      width: 120,
      render: (_, record) => (
        <Tag color="blue">{record.products_count || 0}</Tag>
      ),
    },
    {
      title: 'Aksi',
      key: 'action',
      width: 300,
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
          <Button
            type="link"
            icon={<ShoppingOutlined />}
            onClick={() => handleManageProducts(record)}
            size="small"
          >
            Produk
          </Button>
          {record.status === 'active' ? (
            <Button
              type="link"
              onClick={() => handleDeactivate(record.id)}
              size="small"
            >
              Nonaktifkan
            </Button>
          ) : (
            <Button
              type="link"
              onClick={() => handleActivate(record.id)}
              size="small"
            >
              Aktifkan
            </Button>
          )}
          <Popconfirm
            title="Hapus flash sale ini?"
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
        <h1>Flash Sale</h1>
        <Space>
          <Input
            placeholder="Cari flash sale..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Tambah Flash Sale
          </Button>
        </Space>
      </div>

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
          showTotal: (total, range) => `${range[0]}-${range[1]} dari ${total} flash sale`,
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
        title={editingFlashSale ? 'Edit Flash Sale' : 'Tambah Flash Sale'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false)
          setEditingFlashSale(null)
          form.resetFields()
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="Nama"
            rules={[{ required: true, message: 'Nama harus diisi!' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="start_time"
            label="Waktu Mulai"
            rules={[{ required: true, message: 'Waktu mulai harus diisi!' }]}
          >
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="end_time"
            label="Waktu Selesai"
            rules={[{ required: true, message: 'Waktu selesai harus diisi!' }]}
          >
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isLoading || updateMutation.isLoading}>
                {editingFlashSale ? 'Perbarui' : 'Simpan'}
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

      <Modal
        title={`Kelola Produk - ${editingFlashSale?.name || ''}`}
        open={isProductModalVisible}
        onCancel={() => {
          setIsProductModalVisible(false)
          setSelectedProducts([])
          setSelectedProductIds([])
          setProductSearchText('')
          productForm.resetFields()
        }}
        footer={null}
        width={1000}
      >
        <div style={{ marginBottom: 16 }}>
          <Input
            placeholder="Cari produk..."
            prefix={<SearchOutlined />}
            value={productSearchText}
            onChange={(e) => setProductSearchText(e.target.value)}
            allowClear
          />
        </div>

        <Divider>Produk yang Sudah Ditambahkan</Divider>
        {flashSaleDetail?.products && flashSaleDetail.products.length > 0 ? (
          <Table
            dataSource={flashSaleDetail.products}
            rowKey="product_id"
            pagination={false}
            size="small"
            style={{ marginBottom: 24 }}
            columns={[
              {
                title: 'Nama Produk',
                dataIndex: 'name',
                key: 'name',
              },
              {
                title: 'Harga Original',
                dataIndex: 'original_price',
                key: 'original_price',
                render: (price) => `Rp ${Number(price).toLocaleString('id-ID')}`,
              },
              {
                title: 'Harga Flash Sale',
                dataIndex: 'flash_sale_price',
                key: 'flash_sale_price',
                render: (price) => `Rp ${Number(price).toLocaleString('id-ID')}`,
              },
              {
                title: 'Stock',
                dataIndex: 'stock',
                key: 'stock',
              },
              {
                title: 'Aksi',
                key: 'action',
                render: (_, record) => (
                  <Popconfirm
                    title="Hapus produk dari flash sale?"
                    onConfirm={() => handleRemoveProduct(record.product_id)}
                  >
                    <Button type="link" danger size="small">
                      Hapus
                    </Button>
                  </Popconfirm>
                ),
              },
            ]}
          />
        ) : (
          <p style={{ marginBottom: 24, color: '#999' }}>Belum ada produk yang ditambahkan</p>
        )}

        <Divider>Pilih Produk Baru</Divider>
        <div style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: 16 }}>
          {productsLoading ? (
            <p>Memuat produk...</p>
          ) : (
            <Space direction="vertical" style={{ width: '100%' }} size="small">
              {productsData?.data
                ?.filter(p => !flashSaleDetail?.products?.some(fp => fp.product_id === p.id))
                .map(product => (
                <Card key={product.id} size="small" style={{ marginBottom: 8 }}>
                  <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                    <Checkbox
                      checked={selectedProductIds.includes(product.id)}
                      onChange={(e) => handleProductCheckboxChange(product.id, e.target.checked)}
                    >
                      <Space>
                        <span style={{ fontWeight: 500 }}>{product.name}</span>
                        <Tag>Rp {Number(product.price).toLocaleString('id-ID')}</Tag>
                      </Space>
                    </Checkbox>
                  </Space>
                  {selectedProductIds.includes(product.id) && (
                    <div style={{ marginTop: 12, marginLeft: 24, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
                      <Space direction="vertical" style={{ width: '100%' }} size="small">
                        <Space>
                          <span style={{ width: 150 }}>Harga Flash Sale:</span>
                          <InputNumber
                            min={1}
                            value={selectedProducts.find(p => p.product_id === product.id)?.flash_sale_price || product.price}
                            onChange={(value) => handleUpdateProductPrice(product.id, 'flash_sale_price', value)}
                            formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={(value) => value.replace(/Rp\s?|(,*)/g, '')}
                            style={{ width: 200 }}
                          />
                        </Space>
                        <Space>
                          <span style={{ width: 150 }}>Stock:</span>
                          <InputNumber
                            min={0}
                            value={selectedProducts.find(p => p.product_id === product.id)?.stock || 0}
                            onChange={(value) => handleUpdateProductPrice(product.id, 'stock', value || 0)}
                            style={{ width: 200 }}
                          />
                        </Space>
                        <Space>
                          <span style={{ width: 150 }}>Max Purchase Qty:</span>
                          <InputNumber
                            min={1}
                            value={selectedProducts.find(p => p.product_id === product.id)?.max_purchase_qty || null}
                            onChange={(value) => handleUpdateProductPrice(product.id, 'max_purchase_qty', value || null)}
                            placeholder="Tidak terbatas"
                            style={{ width: 200 }}
                          />
                        </Space>
                      </Space>
                    </div>
                  )}
                </Card>
              ))}
              {productsData?.data?.filter(p => !flashSaleDetail?.products?.some(fp => fp.product_id === p.id)).length === 0 && (
                <p style={{ color: '#999', textAlign: 'center', padding: 20 }}>
                  {productSearchText ? 'Tidak ada produk yang ditemukan' : 'Semua produk sudah ditambahkan'}
                </p>
              )}
            </Space>
          )}
        </div>

        <div style={{ textAlign: 'right', marginTop: 16 }}>
          <Space>
            <Button onClick={() => {
              setIsProductModalVisible(false)
              setSelectedProducts([])
              setSelectedProductIds([])
              setProductSearchText('')
            }}>
              Batal
            </Button>
            <Button 
              type="primary" 
              onClick={handleSubmitProducts}
              loading={bulkAddProductsMutation.isLoading}
              disabled={selectedProducts.length === 0}
            >
              Simpan Produk ({selectedProducts.length})
            </Button>
          </Space>
        </div>
      </Modal>
    </div>
  )
}

export default FlashSales

