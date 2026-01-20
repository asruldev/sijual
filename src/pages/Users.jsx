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
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  KeyOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  updateUserStatus,
  resetUserPassword,
} from '../services/adminApi'

const Users = () => {
  const [form] = Form.useForm()
  const [resetPasswordForm] = Form.useForm()
  const [searchText, setSearchText] = useState('')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isResetPasswordModalVisible, setIsResetPasswordModalVisible] = useState(false)
  const [resetPasswordUser, setResetPasswordUser] = useState(null)
  const [editingUser, setEditingUser] = useState(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['users', searchText],
    () => getUsers({ search: searchText }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    }))
  )

  const createMutation = useMutation(createUser, {
    onSuccess: () => {
      message.success('Pengguna berhasil dibuat!')
      setIsModalVisible(false)
      form.resetFields()
      queryClient.invalidateQueries('users')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal membuat pengguna!')
    },
  })

  const updateMutation = useMutation(
    ({ id, data }) => updateUser(id, data),
    {
      onSuccess: () => {
        message.success('Pengguna berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingUser(null)
        form.resetFields()
        queryClient.invalidateQueries('users')
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal memperbarui pengguna!')
      },
    }
  )

  const deleteMutation = useMutation(deleteUser, {
    onSuccess: () => {
      message.success('Pengguna berhasil dihapus!')
      queryClient.invalidateQueries('users')
    },
    onError: (error) => {
      message.error(error.response?.data?.message || 'Gagal menghapus pengguna!')
    },
  })

  const statusMutation = useMutation(
    ({ id, data }) => updateUserStatus(id, data),
    {
      onSuccess: () => {
        message.success('Status pengguna berhasil diperbarui!')
        queryClient.invalidateQueries('users')
      },
    }
  )

  const resetPasswordMutation = useMutation(
    ({ id, data }) => resetUserPassword(id, data),
    {
      onSuccess: () => {
        message.success('Password berhasil direset!')
        setIsResetPasswordModalVisible(false)
        setResetPasswordUser(null)
        resetPasswordForm.resetFields()
        queryClient.invalidateQueries('users')
      },
      onError: (error) => {
        const errorMsg = error.response?.data?.message || error.response?.data?.errors?.[0]?.message || 'Gagal mereset password!'
        message.error(errorMsg)
      },
    }
  )

  const handleAdd = () => {
    setEditingUser(null)
    setIsModalVisible(true)
    form.resetFields()
  }

  const handleEdit = (record) => {
    setEditingUser(record)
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
    if (editingUser) {
      updateMutation.mutate({ id: editingUser.id, data: values })
    } else {
      createMutation.mutate(values)
    }
  }

  const handleResetPassword = (record) => {
    setResetPasswordUser(record)
    setIsResetPasswordModalVisible(true)
    resetPasswordForm.resetFields()
    // Auto generate password saat modal dibuka
    handleGeneratePassword()
  }

  const handleGeneratePassword = () => {
    // Generate random password dengan kombinasi huruf, angka, dan karakter khusus
    const length = 12
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
    let password = ''
    
    // Pastikan ada minimal 1 huruf besar, 1 huruf kecil, 1 angka, dan 1 karakter khusus
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]
    password += '0123456789'[Math.floor(Math.random() * 10)]
    password += '!@#$%^&*'[Math.floor(Math.random() * 8)]
    
    // Isi sisa dengan karakter random
    for (let i = password.length; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)]
    }
    
    // Shuffle password
    password = password.split('').sort(() => Math.random() - 0.5).join('')
    
    resetPasswordForm.setFieldsValue({ new_password: password })
    message.success('Password baru telah di-generate!')
  }

  const handleResetPasswordSubmit = (values) => {
    if (resetPasswordUser) {
      resetPasswordMutation.mutate({
        id: resetPasswordUser.id,
        data: { new_password: values.new_password }
      })
    }
  }

  const columns = [
    {
      title: 'Nama',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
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
          <Select.Option value="active">Active</Select.Option>
          <Select.Option value="suspended">Suspended</Select.Option>
          <Select.Option value="banned">Banned</Select.Option>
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
          <Button
            type="link"
            icon={<KeyOutlined />}
            onClick={() => handleResetPassword(record)}
          >
            Reset Password
          </Button>
          <Popconfirm
            title="Hapus pengguna ini?"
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
        <h1>Pengguna</h1>
        <Space>
          <Input
            placeholder="Cari pengguna..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Tambah Pengguna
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
        title={editingUser ? 'Edit Pengguna' : 'Tambah Pengguna'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false)
          setEditingUser(null)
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
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Email harus diisi!' },
              { type: 'email', message: 'Email tidak valid!' },
            ]}
          >
            <Input />
          </Form.Item>

          {!editingUser && (
            <Form.Item
              name="password"
              label="Password"
              rules={[{ required: true, message: 'Password harus diisi!' }]}
            >
              <Input.Password />
            </Form.Item>
          )}

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isLoading || updateMutation.isLoading}>
                {editingUser ? 'Perbarui' : 'Simpan'}
              </Button>
              <Button onClick={() => {
                setIsModalVisible(false)
                setEditingUser(null)
                form.resetFields()
              }}>
                Batal
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Reset Password - ${resetPasswordUser?.name || ''}`}
        open={isResetPasswordModalVisible}
        onCancel={() => {
          setIsResetPasswordModalVisible(false)
          setResetPasswordUser(null)
          resetPasswordForm.resetFields()
        }}
        footer={null}
        width={500}
      >
        <Form
          form={resetPasswordForm}
          layout="vertical"
          onFinish={handleResetPasswordSubmit}
        >
          <Form.Item
            label="Email Pengguna"
          >
            <Input value={resetPasswordUser?.email || ''} disabled />
          </Form.Item>

          <Form.Item
            name="new_password"
            label="Password Baru"
            rules={[
              { required: true, message: 'Password baru harus diisi!' },
              { min: 6, message: 'Password minimal 6 karakter!' },
            ]}
          >
            <Input.Password
              placeholder="Masukkan password baru"
              suffix={
                <Button
                  type="link"
                  icon={<ReloadOutlined />}
                  onClick={handleGeneratePassword}
                  size="small"
                  style={{ padding: 0, height: 'auto', fontSize: '12px' }}
                >
                  Generate
                </Button>
              }
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={resetPasswordMutation.isLoading}
                icon={<KeyOutlined />}
              >
                Reset Password
              </Button>
              <Button onClick={() => {
                setIsResetPasswordModalVisible(false)
                setResetPasswordUser(null)
                resetPasswordForm.resetFields()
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

export default Users

