import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import {
  Table,
  Button,
  Space,
  Input,
  Modal,
  Form,
  Select,
  Input as AntInput,
  Tag,
  message,
  Popconfirm,
  Card,
  Row,
  Col,
  Statistic,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  QuestionCircleOutlined,
  EyeOutlined,
  LikeOutlined,
} from '@ant-design/icons'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import {
  getFAQs,
  getFAQCategories,
  getFAQStatistics,
  createFAQ,
  updateFAQ,
  deleteFAQ,
} from '../services/adminApi'

const { TextArea } = AntInput

const FAQs = () => {
  const [form] = Form.useForm()
  const [searchText, setSearchText] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingFAQ, setEditingFAQ] = useState(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['faqs', searchText, selectedCategory, selectedStatus, currentPage, pageSize],
    () => getFAQs({ 
      search: searchText || undefined,
      category: selectedCategory || undefined,
      status: selectedStatus || undefined,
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
  }, [searchText, selectedCategory, selectedStatus])

  const { data: categories } = useQuery('faqCategories', getFAQCategories, {
    select: (res) => res.data.data || [],
  })

  const { data: statistics } = useQuery('faqStatistics', getFAQStatistics, {
    select: (res) => res.data.data || {},
  })

  const createMutation = useMutation(createFAQ, {
    onSuccess: () => {
      message.success('FAQ berhasil dibuat!')
      setIsModalVisible(false)
      form.resetFields()
      queryClient.invalidateQueries('faqs')
      queryClient.invalidateQueries('faqStatistics')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal membuat FAQ!')
    },
  })

  const updateMutation = useMutation(
    ({ id, data }) => updateFAQ(id, data),
    {
      onSuccess: () => {
        message.success('FAQ berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingFAQ(null)
        form.resetFields()
        queryClient.invalidateQueries('faqs')
        queryClient.invalidateQueries('faqStatistics')
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal memperbarui FAQ!')
      },
    }
  )

  const deleteMutation = useMutation(deleteFAQ, {
    onSuccess: () => {
      message.success('FAQ berhasil dihapus!')
      queryClient.invalidateQueries('faqs')
      queryClient.invalidateQueries('faqStatistics')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal menghapus FAQ!')
    },
  })

  const handleAdd = () => {
    setEditingFAQ(null)
    setIsModalVisible(true)
    form.resetFields()
  }

  const handleEdit = (record) => {
    setEditingFAQ(record)
    setIsModalVisible(true)
    form.setFieldsValue(record)
  }

  const handleDelete = (id) => {
    deleteMutation.mutate(id)
  }

  const handleSubmit = (values) => {
    if (editingFAQ) {
      updateMutation.mutate({ id: editingFAQ.id, data: values })
    } else {
      createMutation.mutate(values)
    }
  }

  const categoryColors = {
    payment: 'blue',
    shipping: 'green',
    product: 'orange',
    account: 'purple',
    general: 'default',
  }

  const categoryLabels = {
    payment: 'Pembayaran',
    shipping: 'Pengiriman',
    product: 'Produk',
    account: 'Akun',
    general: 'Umum',
  }

  const columns = [
    {
      title: 'Pertanyaan',
      dataIndex: 'question',
      key: 'question',
      ellipsis: true,
    },
    {
      title: 'Kategori',
      dataIndex: 'category',
      key: 'category',
      render: (category) => (
        <Tag color={categoryColors[category] || 'default'}>
          {categoryLabels[category] || category}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'published' ? 'green' : 'default'}>
          {status === 'published' ? 'Published' : 'Draft'}
        </Tag>
      ),
    },
    {
      title: 'Urutan',
      dataIndex: 'order',
      key: 'order',
      width: 80,
    },
    {
      title: 'Dilihat',
      dataIndex: 'views',
      key: 'views',
      width: 80,
      render: (views) => (
        <Space>
          <EyeOutlined /> {views || 0}
        </Space>
      ),
    },
    {
      title: 'Membantu',
      dataIndex: 'helpful_count',
      key: 'helpful_count',
      width: 100,
      render: (count) => (
        <Space>
          <LikeOutlined /> {count || 0}
        </Space>
      ),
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
          >
            Edit
          </Button>
          <Popconfirm
            title="Hapus FAQ ini?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              Hapus
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      {/* Statistics Cards */}
      {statistics && (
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total FAQ"
                value={statistics.total || 0}
                prefix={<QuestionCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Published"
                value={statistics.published || 0}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Dilihat"
                value={statistics.total_views || 0}
                prefix={<EyeOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Membantu"
                value={statistics.total_helpful || 0}
                prefix={<LikeOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>FAQ</h1>
        <Space>
          <Input
            placeholder="Cari FAQ..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Select
            placeholder="Kategori"
            value={selectedCategory}
            onChange={setSelectedCategory}
            allowClear
            style={{ width: 150 }}
          >
            {categories?.map((cat) => (
              <Select.Option key={cat.category} value={cat.category}>
                {categoryLabels[cat.category] || cat.category} ({cat.count})
              </Select.Option>
            ))}
          </Select>
          <Select
            placeholder="Status"
            value={selectedStatus}
            onChange={setSelectedStatus}
            allowClear
            style={{ width: 120 }}
          >
            <Select.Option value="published">Published</Select.Option>
            <Select.Option value="draft">Draft</Select.Option>
          </Select>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Tambah FAQ
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={Array.isArray(data?.data) ? data.data : []}
        rowKey="id"
        loading={isLoading}
        pagination={{
          total: data?.pagination?.total || data?.meta?.total || 0,
          pageSize: pageSize,
          current: currentPage,
          showSizeChanger: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} dari ${total} FAQ`,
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
        title={editingFAQ ? 'Edit FAQ' : 'Tambah FAQ'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false)
          setEditingFAQ(null)
          form.resetFields()
        }}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="category"
            label="Kategori"
            rules={[{ required: true, message: 'Kategori harus dipilih!' }]}
          >
            <Select>
              <Select.Option value="payment">Pembayaran</Select.Option>
              <Select.Option value="shipping">Pengiriman</Select.Option>
              <Select.Option value="product">Produk</Select.Option>
              <Select.Option value="account">Akun</Select.Option>
              <Select.Option value="general">Umum</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="question"
            label="Pertanyaan"
            rules={[{ required: true, message: 'Pertanyaan harus diisi!' }]}
          >
            <Input placeholder="Masukkan pertanyaan..." />
          </Form.Item>

          <Form.Item
            name="answer"
            label="Jawaban"
            rules={[{ required: true, message: 'Jawaban harus diisi!' }]}
            getValueFromEvent={(value) => value}
          >
            <ReactQuill
              theme="snow"
              style={{ height: '250px', marginBottom: '50px' }}
              modules={{
                toolbar: [
                  [{ 'header': [1, 2, 3, false] }],
                  ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                  ['link'],
                  [{ 'align': [] }],
                  ['clean']
                ],
              }}
            />
          </Form.Item>

          <Form.Item
            name="order"
            label="Urutan"
            rules={[{ required: false }]}
          >
            <Input type="number" placeholder="0" />
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: 'Status harus dipilih!' }]}
          >
            <Select>
              <Select.Option value="published">Published</Select.Option>
              <Select.Option value="draft">Draft</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isLoading || updateMutation.isLoading}>
                {editingFAQ ? 'Perbarui' : 'Simpan'}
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

export default FAQs

