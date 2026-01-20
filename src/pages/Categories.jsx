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
  Tag,
  message,
  Popconfirm,
  ColorPicker,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  updateCategoryStatus,
} from '../services/adminApi'

const Categories = () => {
  const [form] = Form.useForm()
  const [searchText, setSearchText] = useState('')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [imageUrl, setImageUrl] = useState('')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['categories', searchText],
    () => getCategories({ search: searchText }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    }))
  )

  const createMutation = useMutation(createCategory, {
    onSuccess: () => {
      message.success('Kategori berhasil dibuat!')
      setIsModalVisible(false)
      setImageUrl('')
      form.resetFields()
      queryClient.invalidateQueries('categories')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal membuat kategori!')
    },
  })

  const updateMutation = useMutation(
    ({ id, data }) => updateCategory(id, data),
    {
      onSuccess: () => {
        message.success('Kategori berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingCategory(null)
        setImageUrl('')
        form.resetFields()
        queryClient.invalidateQueries('categories')
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal memperbarui kategori!')
      },
    }
  )

  const deleteMutation = useMutation(deleteCategory, {
    onSuccess: () => {
      message.success('Kategori berhasil dihapus!')
      queryClient.invalidateQueries('categories')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal menghapus kategori!')
    },
  })

  const statusMutation = useMutation(
    ({ id, data }) => updateCategoryStatus(id, data),
    {
      onSuccess: () => {
        message.success('Status kategori berhasil diperbarui!')
        queryClient.invalidateQueries('categories')
      },
    }
  )

  const handleAdd = () => {
    setEditingCategory(null)
    setImageUrl('')
    setIsModalVisible(true)
    form.resetFields()
  }

  const handleEdit = (record) => {
    setEditingCategory(record)
    setImageUrl(record.image_url || '')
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
    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, data: values })
    } else {
      createMutation.mutate(values)
    }
  }

  const getStatusColor = (status) => {
    return status === 'active' ? 'green' : 'red'
  }

  const columns = [
    {
      title: 'Gambar',
      key: 'image',
      width: 100,
      render: (_, record) => (
        <img
          src={record.image_url || '/placeholder-image.png'}
          alt={record.image_alt || record.name}
          style={{
            width: 60,
            height: 60,
            objectFit: 'cover',
            borderRadius: 4,
          }}
          onError={(e) => {
            e.target.src = '/placeholder-image.png'
          }}
        />
      ),
    },
    {
      title: 'Nama',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Slug',
      dataIndex: 'slug',
      key: 'slug',
      render: (slug) => (
        <code style={{ fontSize: '12px', color: '#666' }}>{slug}</code>
      ),
    },
    {
      title: 'Deskripsi',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Jumlah Produk',
      dataIndex: 'products_count',
      key: 'products_count',
      align: 'center',
      width: 120,
      render: (count) => (
        <Tag color="blue">{count || 0}</Tag>
      ),
    },
    {
      title: 'Warna',
      dataIndex: 'color',
      key: 'color',
      width: 120,
      render: (color) => {
        if (!color) return <Tag>-</Tag>;
        return (
          <Space>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 4,
                backgroundColor: color,
                border: '1px solid #d9d9d9',
                display: 'inline-block',
              }}
            />
            <span style={{ fontSize: '12px', color: '#666' }}>{color}</span>
          </Space>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 200,
      render: (status, record) => (
        <Space>
          <Tag color={getStatusColor(status)}>
            {status?.toUpperCase()}
          </Tag>
          <Select
            value={status}
            onChange={(value) => handleStatusChange(record.id, value)}
            style={{ width: 100 }}
            size="small"
          >
            <Select.Option value="active">Active</Select.Option>
            <Select.Option value="inactive">Inactive</Select.Option>
          </Select>
        </Space>
      ),
    },
    {
      title: 'Aksi',
      key: 'action',
      align: 'center',
      fixed: 'right',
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
            title="Hapus kategori ini?"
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
        <h1>Kategori</h1>
        <Space>
          <Input
            placeholder="Cari kategori..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Tambah Kategori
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
          pageSize: data?.pagination?.limit || data?.meta?.limit || 10,
          current: data?.pagination?.page || data?.meta?.page || 1,
        }}
      />

      <Modal
        title={editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false)
          setEditingCategory(null)
          setImageUrl('')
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
            label="Nama Kategori"
            rules={[{ required: true, message: 'Nama kategori harus diisi!' }]}
          >
            <Input placeholder="Contoh: Makanan Kucing" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Deskripsi"
            rules={[{ required: false }]}
          >
            <Input.TextArea 
              rows={3} 
              placeholder="Deskripsi kategori..."
            />
          </Form.Item>

          <Form.Item
            name="image_url"
            label="URL Gambar"
            rules={[{ required: false }]}
          >
            <Input 
              placeholder="https://..." 
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </Form.Item>

          {imageUrl && (
            <Form.Item label="Preview">
              <img
                src={imageUrl}
                alt="Preview"
                style={{
                  maxWidth: 200,
                  maxHeight: 200,
                  objectFit: 'cover',
                  borderRadius: 4,
                  border: '1px solid #d9d9d9',
                }}
                onError={(e) => {
                  e.target.src = '/placeholder-image.png'
                }}
              />
            </Form.Item>
          )}

          <Form.Item
            name="color"
            label="Warna"
            rules={[{ required: false }]}
            normalize={(value) => {
              if (!value) return undefined;
              if (typeof value === 'string') return value;
              return value?.toHexString?.() || value;
            }}
            getValueFromEvent={(color) => {
              if (!color) return undefined;
              if (typeof color === 'string') return color;
              return color?.toHexString?.() || color;
            }}
          >
            <ColorPicker 
              showText
              format="hex"
            />
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: 'Status harus dipilih!' }]}
          >
            <Select>
              <Select.Option value="active">Active</Select.Option>
              <Select.Option value="inactive">Inactive</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isLoading || updateMutation.isLoading}>
                {editingCategory ? 'Perbarui' : 'Simpan'}
              </Button>
              <Button onClick={() => {
                setIsModalVisible(false)
                setImageUrl('')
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

export default Categories

