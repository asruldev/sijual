import { useState } from 'react'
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
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import {
  getStaticPages,
  createStaticPage,
  updateStaticPage,
  deleteStaticPage,
  updateStaticPageStatus,
} from '../services/adminApi'

const StaticPages = () => {
  const [form] = Form.useForm()
  const [searchText, setSearchText] = useState('')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingPage, setEditingPage] = useState(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['staticPages', searchText],
    () => getStaticPages({ search: searchText }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    }))
  )

  const createMutation = useMutation(createStaticPage, {
    onSuccess: () => {
      message.success('Halaman berhasil dibuat!')
      setIsModalVisible(false)
      form.resetFields()
      queryClient.invalidateQueries('staticPages')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal membuat halaman!')
    },
  })

  const updateMutation = useMutation(
    ({ id, data }) => updateStaticPage(id, data),
    {
      onSuccess: () => {
        message.success('Halaman berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingPage(null)
        form.resetFields()
        queryClient.invalidateQueries('staticPages')
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal memperbarui halaman!')
      },
    }
  )

  const deleteMutation = useMutation(deleteStaticPage, {
    onSuccess: () => {
      message.success('Halaman berhasil dihapus!')
      queryClient.invalidateQueries('staticPages')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal menghapus halaman!')
    },
  })

  const statusMutation = useMutation(
    ({ id, data }) => updateStaticPageStatus(id, data),
    {
      onSuccess: () => {
        message.success('Status halaman berhasil diperbarui!')
        queryClient.invalidateQueries('staticPages')
      },
    }
  )

  const handleAdd = () => {
    setEditingPage(null)
    setIsModalVisible(true)
    form.resetFields()
  }

  const handleEdit = (record) => {
    setEditingPage(record)
    setIsModalVisible(true)
    form.setFieldsValue(record)
  }

  const handleDelete = (id) => {
    deleteMutation.mutate(id)
  }

  const handleStatusChange = (id, status) => {
    statusMutation.mutate({ id, data: { status } })
  }

  const handleSubmit = (values) => {
    if (editingPage) {
      updateMutation.mutate({ id: editingPage.id, data: values })
    } else {
      createMutation.mutate(values)
    }
  }

  const columns = [
    {
      title: 'Judul',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Tipe',
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: 'Slug',
      dataIndex: 'slug',
      key: 'slug',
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
          <Select.Option value="draft">Draft</Select.Option>
        </Select>
      ),
    },
    {
      title: 'Aksi',
      key: 'action',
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
            title="Hapus halaman ini?"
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
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>Halaman Statis</h1>
        <Space>
          <Input
            placeholder="Cari halaman..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Tambah Halaman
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
          pageSize: data?.pagination?.limit || data?.meta?.limit || 10,
          current: data?.pagination?.page || data?.meta?.page || 1,
        }}
      />

      <Modal
        title={editingPage ? 'Edit Halaman' : 'Tambah Halaman'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false)
          setEditingPage(null)
          form.resetFields()
        }}
        footer={null}
        width={900}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="title"
            label="Judul"
            rules={[{ required: true, message: 'Judul harus diisi!' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="type"
            label="Tipe"
            rules={[{ required: true, message: 'Tipe harus dipilih!' }]}
          >
            <Select>
              <Select.Option value="tnc">Terms & Conditions</Select.Option>
              <Select.Option value="faq">FAQ</Select.Option>
              <Select.Option value="about">About</Select.Option>
              <Select.Option value="privacy">Privacy Policy</Select.Option>
              <Select.Option value="contact">Contact</Select.Option>
              <Select.Option value="custom">Custom</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="content"
            label="Konten"
            rules={[{ required: true, message: 'Konten harus diisi!' }]}
            getValueFromEvent={(value) => value}
          >
            <ReactQuill
              theme="snow"
              style={{ height: '300px', marginBottom: '50px' }}
              modules={{
                toolbar: [
                  [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
                  [{ 'font': [] }],
                  [{ 'size': [] }],
                  ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                  [{ 'list': 'ordered'}, { 'list': 'bullet' }, { 'indent': '-1'}, { 'indent': '+1' }],
                  ['link', 'image'],
                  [{ 'align': [] }],
                  [{ 'color': [] }, { 'background': [] }],
                  ['clean']
                ],
              }}
            />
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
                {editingPage ? 'Perbarui' : 'Simpan'}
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

export default StaticPages

