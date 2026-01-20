import { useState, useEffect } from 'react'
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
  Upload,
  Image,
  Tag,
  message,
  Popconfirm,
  Card,
  Row,
  Col,
  Switch,
  Tabs,
  Steps,
  Alert,
  Progress,
  Typography,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  UploadOutlined,
  DeleteFilled,
  DownloadOutlined,
  FileExcelOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import * as XLSX from 'xlsx'
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStatus,
  updateProductStock,
  bulkImportProducts,
  downloadImportTemplate,
  validateImport,
  uploadFile,
  deleteFile,
} from '../services/adminApi'
import { getCategories } from '../services/adminApi'

const { TextArea } = Input

const Products = () => {
  const [form] = Form.useForm()
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [imageList, setImageList] = useState([])
  const [activeTab, setActiveTab] = useState('list')
  const [bulkUploadFile, setBulkUploadFile] = useState(null)
  const [importProgress, setImportProgress] = useState(0)
  const [importResult, setImportResult] = useState(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['products', searchText, statusFilter, currentPage, pageSize],
    () => getProducts({ 
      search: searchText, 
      status: statusFilter || undefined,
      page: currentPage,
      limit: pageSize
    }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    }))
  )

  const { data: categories } = useQuery(
    'categories',
    () => getCategories().then(res => ({
      data: res.data.data || []
    }))
  )

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchText, statusFilter])

  const createMutation = useMutation(createProduct, {
    onSuccess: () => {
      message.success('Produk berhasil dibuat!')
      setIsModalVisible(false)
      form.resetFields()
      setImageList([])
      queryClient.invalidateQueries('products')
    },
    onError: async (error) => {
      const errorMsg = error.response?.data?.message || error.response?.data?.errors?.[0]?.message || 'Gagal membuat produk!'
      message.error(errorMsg)
      
      // Hapus file yang baru diupload jika save gagal
      await cleanupUploadedFiles()
      
      // Reset imageList setelah cleanup
      setImageList([])
    },
  })

  const updateMutation = useMutation(
    ({ id, data }) => updateProduct(id, data),
    {
      onSuccess: () => {
        message.success('Produk berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingProduct(null)
        form.resetFields()
        setImageList([])
        queryClient.invalidateQueries('products')
      },
      onError: async (error) => {
        const errorMsg = error.response?.data?.message || error.response?.data?.errors?.[0]?.message || 'Gagal memperbarui produk!'
        message.error(errorMsg)
        
        // Hapus file yang baru diupload jika save gagal
        await cleanupUploadedFiles()
        
        // Kembalikan imageList ke state sebelum edit (gambar yang sudah ada)
        if (editingProduct && editingProduct.images) {
          const existingImages = editingProduct.images.map((img, index) => ({
            uid: `-${index}`,
            name: `image-${index}.png`,
            status: 'done',
            url: img.url || img.image_url,
            isNewUpload: false,
          }))
          setImageList(existingImages)
        }
      },
    }
  )

  const deleteMutation = useMutation(deleteProduct, {
    onSuccess: () => {
      message.success('Produk berhasil dihapus!')
      queryClient.invalidateQueries('products')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal menghapus produk!')
    },
  })

  const statusMutation = useMutation(
    ({ id, data }) => updateProductStatus(id, data),
    {
      onSuccess: () => {
        message.success('Status produk berhasil diperbarui!')
        queryClient.invalidateQueries('products')
      },
    }
  )

  const stockMutation = useMutation(
    ({ id, data }) => updateProductStock(id, data),
    {
      onSuccess: () => {
        message.success('Stok produk berhasil diperbarui!')
        queryClient.invalidateQueries('products')
      },
    }
  )

  const handleGenerateSKU = () => {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 1000)
    const newSKU = `SKU-${timestamp}-${random}`
    form.setFieldsValue({ sku_id: newSKU })
    message.success('SKU baru telah di-generate!')
  }

  const handleAdd = () => {
    setEditingProduct(null)
    setIsModalVisible(true)
    form.resetFields()
    setImageList([])
    // Auto generate SKU saat add produk baru
    handleGenerateSKU()
  }

  const handleEdit = async (record) => {
    try {
      const response = await getProduct(record.id)
      const product = response.data.data || response.data
      
      setEditingProduct(product)
      setIsModalVisible(true)
      
      // Set form values
      const formValues = {
        ...product,
        category_ids: product.categories?.map(cat => cat.id) || [],
      }
      form.setFieldsValue(formValues)
      
      // Set images - mark existing images as not new upload
      if (product.images && product.images.length > 0) {
        const images = product.images.map((img, index) => ({
          uid: `existing-${index}-${img.id || index}`,
          name: `image-${index}.png`,
          status: 'done',
          url: img.url || img.image_url,
          isNewUpload: false, // Mark as existing image
        }))
        setImageList(images)
      } else {
        setImageList([])
      }
    } catch (error) {
      message.error('Gagal memuat data produk!')
    }
  }

  const handleDelete = (id) => {
    deleteMutation.mutate(id)
  }

  const handleStatusChange = (id, status) => {
    statusMutation.mutate({ id, data: { status } })
  }

  const handleStockChange = (id, stock) => {
    if (stock === null || stock === undefined) return
    stockMutation.mutate({ id, data: { stock } })
  }

  const handleSubmit = async (values) => {
    // Check if there are still uploading images
    const uploadingImages = imageList.filter(img => img.status === 'uploading')
    if (uploadingImages.length > 0) {
      message.warning('Tunggu hingga semua gambar selesai diupload!')
      return
    }

    // Check if there are images with error status
    const errorImages = imageList.filter(img => img.status === 'error')
    if (errorImages.length > 0) {
      message.error('Ada gambar yang gagal diupload. Silakan hapus atau upload ulang!')
      return
    }

    // Process images - use URL from file upload API response
    const processedImages = imageList
      .filter(img => img.status === 'done')
      .map((img) => {
        // Use URL from file upload API response
        const imageUrl = img.url || img.response?.url
        if (!imageUrl) {
          console.warn('Image URL not found for image:', img)
        }
        return {
          url: imageUrl,
          alt: img.alt || values.name,
        }
      })
      .filter(img => img.url) // Remove images without URL

    // Validate at least one image for new product
    if (!editingProduct && processedImages.length === 0) {
      message.error('Minimal satu gambar diperlukan!')
      return
    }

    const submitData = {
      ...values,
      images: processedImages,
      is_preorder: values.is_preorder || false,
    }

    // Remove sku_id saat edit karena tidak boleh diubah
    if (editingProduct) {
      delete submitData.sku_id
      updateMutation.mutate({ id: editingProduct.id, data: submitData })
    } else {
      createMutation.mutate(submitData)
    }
  }

  const handleImageChange = ({ fileList }) => {
    // Separate existing files and new files
    const existingFiles = fileList.filter(file => !file.originFileObj || file.url)
    const newFiles = fileList.filter(file => file.originFileObj && !file.url)
    
    // Update UI immediately with uploading status for new files
    const immediateList = [
      ...existingFiles,
      ...newFiles.map(file => ({ ...file, status: 'uploading', isNewUpload: true }))
    ]
    setImageList(immediateList)
    
    // Upload new files using API file upload endpoint
    if (newFiles.length > 0) {
      // Process uploads in parallel
      Promise.all(
        newFiles.map(async (file) => {
          try {
            // Upload file to server using file upload API endpoint
            const response = await uploadFile(file.originFileObj, {
              folder: 'products'
            })
            
            const uploadedData = response.data.data
            const uploadedUrl = uploadedData?.url
            const fileId = uploadedData?.id
            
            if (!uploadedUrl) {
              throw new Error('URL tidak ditemukan dalam response upload')
            }
            
            // Update the file in the list with uploaded URL and file ID
            setImageList(prev => prev.map(f => 
              f.uid === file.uid 
                ? { 
                    ...f, 
                    url: uploadedUrl, 
                    status: 'done', 
                    response: uploadedData,
                    fileId: fileId,
                    isNewUpload: true
                  }
                : f
            ))
            
            return { success: true, file }
          } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || 'Gagal mengupload gambar!'
            message.error(errorMsg)
            
            // Update status to error
            setImageList(prev => prev.map(f => 
              f.uid === file.uid ? { ...f, status: 'error' } : f
            ))
            
            return { success: false, file, error }
          }
        })
      ).catch(err => {
        console.error('Error during image uploads:', err)
      })
    }
  }

  const handleImageRemove = async (file) => {
    // Jika file baru diupload (belum tersimpan di produk), hapus dari server
    if (file.isNewUpload && file.fileId) {
      try {
        await deleteFile(file.fileId)
      } catch (error) {
        console.error('Gagal menghapus file dari server:', error)
        // Tetap lanjutkan hapus dari UI meskipun gagal hapus dari server
      }
    }
    
    const newList = imageList.filter(item => item.uid !== file.uid)
    setImageList(newList)
    return true
  }

  // Fungsi untuk cleanup file yang baru diupload saat error
  const cleanupUploadedFiles = async () => {
    const newUploadedFiles = imageList.filter(img => img.isNewUpload && img.fileId && img.status === 'done')
    
    if (newUploadedFiles.length === 0) {
      return
    }

    // Hapus semua file yang baru diupload
    const deletePromises = newUploadedFiles.map(async (img) => {
      try {
        await deleteFile(img.fileId)
        console.log(`File ${img.fileId} berhasil dihapus`)
      } catch (error) {
        console.error(`Gagal menghapus file ${img.fileId}:`, error)
        // Tetap lanjutkan meskipun ada yang gagal
      }
    })

    await Promise.all(deletePromises)
  }

  const beforeUpload = (file) => {
    const isImage = file.type.startsWith('image/')
    if (!isImage) {
      message.error('Hanya file gambar yang diizinkan!')
      return Upload.LIST_IGNORE
    }
    const isLt5M = file.size / 1024 / 1024 < 5
    if (!isLt5M) {
      message.error('Gambar harus lebih kecil dari 5MB!')
      return Upload.LIST_IGNORE
    }
    return false // Prevent auto upload, we handle it manually
  }

  const columns = [
    {
      title: 'Gambar',
      dataIndex: 'images',
      key: 'images',
      width: 100,
      render: (images, record) => {
        const imageUrl = images?.[0]?.url || images?.[0]?.image_url || record.image_url
        return (
          <Image
            width={50}
            height={50}
            src={imageUrl}
            fallback="/placeholder.png"
            style={{ objectFit: 'cover', borderRadius: 4 }}
          />
        )
      },
    },
    {
      title: 'SKU',
      dataIndex: 'sku_id',
      key: 'sku_id',
      width: 120,
      render: (sku) => (
        <Typography.Text color="blue" copyable>
          {sku}
        </Typography.Text>
      ),
    },
    {
      title: 'Nama',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      width: 250,
    },
    {
      title: 'Harga',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      render: (price) => price ? `Rp ${Number(price).toLocaleString('id-ID')}` : '-',
    },
    {
      title: 'Stok',
      dataIndex: 'stock',
      key: 'stock',
      width: 120,
      render: (stock, record) => (
        <InputNumber
          min={0}
          value={stock || 0}
          onChange={(value) => handleStockChange(record.id, value)}
          style={{ width: 100 }}
          onBlur={() => queryClient.invalidateQueries('products')}
        />
      ),
    },
    {
      title: 'Kondisi',
      dataIndex: 'condition',
      key: 'condition',
      width: 100,
      render: (condition) => (
        <Tag color={condition === 'baru' ? 'green' : 'orange'}>
          {condition === 'baru' ? 'Baru' : 'Bekas'}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status, record) => (
        <Select
          value={status}
          onChange={(value) => handleStatusChange(record.id, value)}
          style={{ width: 120 }}
        >
          <Select.Option value="active">Active</Select.Option>
          <Select.Option value="inactive">Inactive</Select.Option>
          <Select.Option value="draft">Draft</Select.Option>
        </Select>
      ),
    },
    {
      title: 'Aksi',
      key: 'action',
      width: 150,
      fixed: 'right',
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
            title="Hapus produk ini?"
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

  const handleDownloadTemplate = async () => {
    try {
      const response = await downloadImportTemplate()
      const templateData = response.data.data // Extract template data from API response
      
      if (!templateData || !templateData.headers) {
        throw new Error('Invalid template data')
      }

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new()
      
      // Create worksheet from headers and sample data
      const worksheetData = [templateData.headers, templateData.sampleData]
      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)

      // Set column widths if provided
      if (templateData.columnWidths && Array.isArray(templateData.columnWidths)) {
        worksheet['!cols'] = templateData.columnWidths
      }

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Template')

      // Generate Excel file
      const excelBuffer = XLSX.write(workbook, {
        type: 'array',
        bookType: 'xlsx'
      })

      // Create blob and download
      const blob = new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'product-import-template.xlsx')
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      
      message.success('Template berhasil diunduh!')
    } catch (error) {
      console.error('Download template error:', error)
      message.error('Gagal mengunduh template!')
    }
  }

  const handleFileUpload = (file) => {
    setBulkUploadFile(file)
    return false // Prevent auto upload
  }

  const handleBulkImport = async () => {
    if (!bulkUploadFile) {
      message.error('Pilih file terlebih dahulu!')
      return
    }

    try {
      setImportProgress(0)
      const formData = new FormData()
      formData.append('file', bulkUploadFile)

      // Simulate progress
      const progressInterval = setInterval(() => {
        setImportProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      const response = await bulkImportProducts(formData)
      clearInterval(progressInterval)
      setImportProgress(100)

      const result = response.data.data || response.data
      setImportResult(result)
      
      if (result.failed === 0) {
        message.success(`Berhasil mengimpor ${result.imported || 0} produk!`)
      } else {
        message.warning(`Berhasil: ${result.imported || 0}, Gagal: ${result.failed || 0}`)
      }

      queryClient.invalidateQueries('products')
    } catch (error) {
      setImportProgress(0)
      message.error(error.response?.data?.message || 'Gagal mengimpor produk!')
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>Produk</h1>
        {activeTab === 'list' && (
          <Space>
            <Input
              placeholder="Cari produk..."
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
              <Select.Option value="active">Active</Select.Option>
              <Select.Option value="inactive">Inactive</Select.Option>
              <Select.Option value="draft">Draft</Select.Option>
            </Select>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              Tambah Produk
            </Button>
          </Space>
        )}
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: 'list',
            label: 'Daftar Produk',
            children: (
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
                  showTotal: (total, range) => `${range[0]}-${range[1]} dari ${total} produk`,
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
            ),
          },
          {
            key: 'bulk',
            label: 'Bulk Upload',
            children: (
              <Card>
                <Alert
                  message="Bulk Upload Produk"
                  description="Upload file Excel/CSV untuk mengimpor banyak produk sekaligus. Download template terlebih dahulu untuk format yang benar."
                  type="info"
                  showIcon
                  style={{ marginBottom: 24 }}
                />

                <Steps
                  current={bulkUploadFile ? (importResult ? 2 : 1) : 0}
                  items={[
                    {
                      title: 'Download Template',
                      description: 'Download template Excel',
                    },
                    {
                      title: 'Upload File',
                      description: 'Upload file yang sudah diisi',
                    },
                    {
                      title: 'Selesai',
                      description: 'Import selesai',
                    },
                  ]}
                  style={{ marginBottom: 24 }}
                />

                <Space direction="vertical" style={{ width: '100%' }} size="large">
                  <Card title="Step 1: Download Template">
                    <Button
                      type="primary"
                      icon={<DownloadOutlined />}
                      onClick={handleDownloadTemplate}
                    >
                      Download Template Excel
                    </Button>
                    <div style={{ marginTop: 16, color: '#8c8c8c' }}>
                      Template berisi kolom: sku_id, name, description, price, stock, condition, category_ids, status
                    </div>
                  </Card>

                  <Card title="Step 2: Upload File">
                    <Upload
                      beforeUpload={handleFileUpload}
                      accept=".xlsx,.xls,.csv"
                      maxCount={1}
                      onRemove={() => {
                        setBulkUploadFile(null)
                        setImportResult(null)
                        setImportProgress(0)
                      }}
                    >
                      <Button icon={<UploadOutlined />}>
                        Pilih File Excel/CSV
                      </Button>
                    </Upload>
                    {bulkUploadFile && (
                      <div style={{ marginTop: 16 }}>
                        <Tag color="blue">{bulkUploadFile.name}</Tag>
                        <Tag>{(bulkUploadFile.size / 1024).toFixed(2)} KB</Tag>
                      </div>
                    )}
                  </Card>

                  {bulkUploadFile && (
                    <Card title="Step 3: Import Produk">
                      {importProgress > 0 && importProgress < 100 && (
                        <Progress percent={importProgress} status="active" />
                      )}
                      {importResult && (
                        <Alert
                          message="Hasil Import"
                          description={
                            <div>
                              <p>Berhasil: {importResult.imported || 0}</p>
                              <p>Gagal: {importResult.failed || 0}</p>
                              {importResult.errors && importResult.errors.length > 0 && (
                                <div style={{ marginTop: 8 }}>
                                  <strong>Error:</strong>
                                  <ul>
                                    {importResult.errors.slice(0, 5).map((err, idx) => (
                                      <li key={idx}>{err.message || err.error}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          }
                          type={importResult.failed === 0 ? 'success' : 'warning'}
                          style={{ marginTop: 16 }}
                        />
                      )}
                      <Button
                        type="primary"
                        icon={<FileExcelOutlined />}
                        onClick={handleBulkImport}
                        loading={importProgress > 0 && importProgress < 100}
                        disabled={!bulkUploadFile}
                        style={{ marginTop: 16 }}
                      >
                        Import Produk
                      </Button>
                    </Card>
                  )}
                </Space>
              </Card>
            ),
          },
        ]}
      />

      <Modal
        title={editingProduct ? 'Edit Produk' : 'Tambah Produk'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false)
          setEditingProduct(null)
          form.resetFields()
          setImageList([])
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
                name="sku_id"
                label="SKU ID"
                rules={[{ required: true, message: 'SKU ID harus diisi!' }]}
              >
                <Input 
                  placeholder="Contoh: PROD-001" 
                  disabled={!!editingProduct}
                  suffix={
                    !editingProduct && (
                      <Button
                        type="link"
                        icon={<ReloadOutlined />}
                        onClick={handleGenerateSKU}
                        size="small"
                        style={{ padding: 0, height: 'auto', fontSize: '12px' }}
                      >
                        Generate
                      </Button>
                    )
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="condition"
                label="Kondisi"
                rules={[{ required: true, message: 'Kondisi harus dipilih!' }]}
              >
                <Select placeholder="Pilih kondisi">
                  <Select.Option value="baru">Baru</Select.Option>
                  <Select.Option value="bekas">Bekas</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="name"
            label="Nama Produk"
            rules={[{ required: true, message: 'Nama produk harus diisi!' }]}
          >
            <Input placeholder="Masukkan nama produk" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Deskripsi Singkat"
            rules={[{ required: true, message: 'Deskripsi harus diisi!' }]}
          >
            <TextArea rows={3} placeholder="Deskripsi singkat produk" />
          </Form.Item>

          <Form.Item
            name="long_description"
            label="Deskripsi Lengkap"
          >
            <TextArea rows={4} placeholder="Deskripsi lengkap produk" />
          </Form.Item>

          <Form.Item
            name="category_ids"
            label="Kategori"
            rules={[{ required: true, message: 'Pilih minimal satu kategori!' }]}
          >
            <Select
              mode="multiple"
              placeholder="Pilih kategori"
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={categories?.data?.map(cat => ({
                value: cat.id,
                label: cat.name,
              })) || []}
            />
          </Form.Item>

          <Form.Item
            label="Gambar Produk"
            rules={[{ required: !editingProduct, message: 'Minimal satu gambar diperlukan!' }]}
          >
            <Upload
              listType="picture-card"
              fileList={imageList}
              onChange={handleImageChange}
              onRemove={handleImageRemove}
              beforeUpload={beforeUpload}
              accept="image/*"
              multiple
            >
              {imageList.length < 5 && (
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>Upload</div>
                </div>
              )}
            </Upload>
            <div style={{ marginTop: 8, color: '#8c8c8c', fontSize: 12 }}>
              Maksimal 5 gambar, ukuran maksimal 5MB per gambar
            </div>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="price"
                label="Harga"
                rules={[{ required: true, message: 'Harga harus diisi!' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/Rp\s?|(,*)/g, '')}
                  min={0}
                  placeholder="0"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="original_price"
                label="Harga Asli (Optional)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/Rp\s?|(,*)/g, '')}
                  min={0}
                  placeholder="Harga sebelum diskon"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="stock"
                label="Stok"
                rules={[{ required: true, message: 'Stok harus diisi!' }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="minimum_order"
                label="Minimum Order"
              >
                <InputNumber min={1} style={{ width: '100%' }} defaultValue={1} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true, message: 'Status harus dipilih!' }]}
              >
                <Select>
                  <Select.Option value="active">Active</Select.Option>
                  <Select.Option value="inactive">Inactive</Select.Option>
                  <Select.Option value="draft">Draft</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={6}>
              <Form.Item
                name="weight"
                label="Berat (gram)"
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="length"
                label="Panjang (cm)"
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="width"
                label="Lebar (cm)"
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="height"
                label="Tinggi (cm)"
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="is_preorder"
            label="Preorder"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={createMutation.isLoading || updateMutation.isLoading}
              >
                {editingProduct ? 'Perbarui' : 'Simpan'}
              </Button>
              <Button onClick={() => {
                setIsModalVisible(false)
                setEditingProduct(null)
                form.resetFields()
                setImageList([])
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

export default Products
