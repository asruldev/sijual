import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import {
  Tabs,
  Table,
  Button,
  Space,
  Input,
  Modal,
  Form,
  Select,
  message,
  Popconfirm,
  Tag,
  Tooltip,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import {
  getProvinces,
  getCities,
  getDistricts,
  createProvince,
  createCity,
  createDistrict,
  updateProvince,
  updateCity,
  updateDistrict,
  deleteProvince,
  deleteCity,
  deleteDistrict,
  setCityProvider,
  getProviders,
} from '../services/adminApi'

const Locations = () => {
  const [activeTab, setActiveTab] = useState('provinces')
  const [searchText, setSearchText] = useState('')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isProviderModalVisible, setIsProviderModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [editingCityForProvider, setEditingCityForProvider] = useState(null)
  const [form] = Form.useForm()
  const [providerForm] = Form.useForm()
  const queryClient = useQueryClient()

  const { data: provinces } = useQuery(
    ['provinces', searchText],
    () => getProvinces({ search: searchText }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    })),
    { enabled: activeTab === 'provinces' }
  )

  const { data: cities } = useQuery(
    ['cities', searchText],
    () => getCities({ search: searchText }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    })),
    { enabled: activeTab === 'cities' }
  )

  const { data: districts } = useQuery(
    ['districts', searchText],
    () => getDistricts({ search: searchText }).then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    })),
    { enabled: activeTab === 'districts' }
  )

  const { data: locationProviders } = useQuery(
    'locationProviders',
    () => getProviders().then(res => res.data.data || []),
    { enabled: activeTab === 'cities' }
  )

  const createProvinceMutation = useMutation(createProvince, {
    onSuccess: () => {
      message.success('Provinsi berhasil dibuat!')
      setIsModalVisible(false)
      form.resetFields()
      queryClient.invalidateQueries('provinces')
    },
  })

  const createCityMutation = useMutation(createCity, {
    onSuccess: () => {
      message.success('Kota berhasil dibuat!')
      setIsModalVisible(false)
      form.resetFields()
      queryClient.invalidateQueries('cities')
    },
  })

  const createDistrictMutation = useMutation(createDistrict, {
    onSuccess: () => {
      message.success('Kecamatan berhasil dibuat!')
      setIsModalVisible(false)
      form.resetFields()
      queryClient.invalidateQueries('districts')
    },
  })

  const updateProvinceMutation = useMutation(
    ({ id, data }) => updateProvince(id, data),
    {
      onSuccess: () => {
        message.success('Provinsi berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingItem(null)
        form.resetFields()
        queryClient.invalidateQueries('provinces')
      },
    }
  )

  const updateCityMutation = useMutation(
    ({ id, data }) => updateCity(id, data),
    {
      onSuccess: () => {
        message.success('Kota berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingItem(null)
        form.resetFields()
        queryClient.invalidateQueries('cities')
      },
    }
  )

  const updateDistrictMutation = useMutation(
    ({ id, data }) => updateDistrict(id, data),
    {
      onSuccess: () => {
        message.success('Kecamatan berhasil diperbarui!')
        setIsModalVisible(false)
        setEditingItem(null)
        form.resetFields()
        queryClient.invalidateQueries('districts')
      },
    }
  )

  const deleteProvinceMutation = useMutation(deleteProvince, {
    onSuccess: () => {
      message.success('Provinsi berhasil dihapus!')
      queryClient.invalidateQueries('provinces')
    },
  })

  const deleteCityMutation = useMutation(deleteCity, {
    onSuccess: () => {
      message.success('Kota berhasil dihapus!')
      queryClient.invalidateQueries('cities')
    },
  })

  const deleteDistrictMutation = useMutation(deleteDistrict, {
    onSuccess: () => {
      message.success('Kecamatan berhasil dihapus!')
      queryClient.invalidateQueries('districts')
    },
  })

  const setCityProviderMutation = useMutation(
    ({ id, data }) => setCityProvider(id, data),
    {
      onSuccess: () => {
        message.success('Provider ID berhasil disimpan!')
        setIsProviderModalVisible(false)
        setEditingCityForProvider(null)
        providerForm.resetFields()
        queryClient.invalidateQueries('cities')
      },
      onError: (error) => {
        message.error(error.response?.data?.message || 'Gagal menyimpan provider ID')
      },
    }
  )

  const handleAdd = () => {
    setEditingItem(null)
    setIsModalVisible(true)
    form.resetFields()
  }

  const handleEdit = (record) => {
    setEditingItem(record)
    setIsModalVisible(true)
    form.setFieldsValue(record)
  }

  const handleSubmit = (values) => {
    if (editingItem) {
      switch (activeTab) {
        case 'provinces':
          updateProvinceMutation.mutate({ id: editingItem.id, data: values })
          break
        case 'cities':
          updateCityMutation.mutate({ id: editingItem.id, data: values })
          break
        case 'districts':
          updateDistrictMutation.mutate({ id: editingItem.id, data: values })
          break
      }
    } else {
      switch (activeTab) {
        case 'provinces':
          createProvinceMutation.mutate(values)
          break
        case 'cities':
          createCityMutation.mutate(values)
          break
        case 'districts':
          createDistrictMutation.mutate(values)
          break
      }
    }
  }

  const provinceColumns = [
    { title: 'Nama', dataIndex: 'name', key: 'name' },
    {
      title: 'Aksi',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Hapus provinsi ini?"
            onConfirm={() => deleteProvinceMutation.mutate(record.id)}
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              Hapus
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const handleSetProvider = (record) => {
    setEditingCityForProvider(record)
    setIsProviderModalVisible(true)
    
    // Find RajaOngkir provider ID
    const rajaOngkirProvider = locationProviders?.find(p => p.name === 'rajaongkir' || p.name === 'komerce')
    const existingProviderId = record.provider_ids?.find(p => 
      p.provider_id === rajaOngkirProvider?.id
    )
    
    providerForm.setFieldsValue({
      provider_name: 'rajaongkir',
      provider_location_id: existingProviderId?.provider_location_id || '',
    })
  }

  const handleProviderSubmit = (values) => {
    if (!editingCityForProvider) return
    
    setCityProviderMutation.mutate({
      id: editingCityForProvider.id,
      data: values
    })
  }

  const cityColumns = [
    { title: 'Nama', dataIndex: 'name', key: 'name' },
    { title: 'Provinsi', dataIndex: ['province', 'name'], key: 'province' },
    {
      title: 'RajaOngkir ID',
      key: 'provider_id',
      width: 150,
      render: (_, record) => {
        const rajaOngkirProvider = locationProviders?.find(p => p.name === 'rajaongkir' || p.name === 'komerce')
        const providerId = record.provider_ids?.find(p => 
          p.provider_id === rajaOngkirProvider?.id
        )
        
        if (providerId?.provider_location_id) {
          return (
            <Tooltip title={`Provider ID: ${providerId.provider_location_id}`}>
              <Tag color="green" style={{ cursor: 'pointer' }}>
                {providerId.provider_location_id}
              </Tag>
            </Tooltip>
          )
        } else {
          return (
            <Tag color="red">Belum dikonfigurasi</Tag>
          )
        }
      },
    },
    {
      title: 'Aksi',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            Edit
          </Button>
          <Button 
            type="link" 
            onClick={() => handleSetProvider(record)}
            style={{ color: '#1890ff' }}
          >
            Set RajaOngkir ID
          </Button>
          <Popconfirm
            title="Hapus kota ini?"
            onConfirm={() => deleteCityMutation.mutate(record.id)}
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              Hapus
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const districtColumns = [
    { title: 'Nama', dataIndex: 'name', key: 'name' },
    { title: 'Kota', dataIndex: ['city', 'name'], key: 'city' },
    {
      title: 'Aksi',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Hapus kecamatan ini?"
            onConfirm={() => deleteDistrictMutation.mutate(record.id)}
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
        <h1>Lokasi</h1>
        <Space>
          <Input
            placeholder="Cari..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Tambah
          </Button>
        </Space>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: 'provinces',
            label: 'Provinsi',
            children: (
              <Table
                columns={provinceColumns}
                dataSource={Array.isArray(provinces?.data) ? provinces.data : []}
                rowKey="id"
                pagination={{
                  total: provinces?.pagination?.total || provinces?.meta?.total || 0,
                  pageSize: provinces?.pagination?.limit || provinces?.meta?.limit || 10,
                }}
              />
            ),
          },
          {
            key: 'cities',
            label: 'Kota',
            children: (
              <Table
                columns={cityColumns}
                dataSource={Array.isArray(cities?.data) ? cities.data : []}
                rowKey="id"
                pagination={{
                  total: cities?.pagination?.total || cities?.meta?.total || 0,
                  pageSize: cities?.pagination?.limit || cities?.meta?.limit || 10,
                }}
              />
            ),
          },
          {
            key: 'districts',
            label: 'Kecamatan',
            children: (
              <Table
                columns={districtColumns}
                dataSource={Array.isArray(districts?.data) ? districts.data : []}
                rowKey="id"
                pagination={{
                  total: districts?.pagination?.total || districts?.meta?.total || 0,
                  pageSize: districts?.pagination?.limit || districts?.meta?.limit || 10,
                }}
              />
            ),
          },
        ]}
      />

      <Modal
        title={
          editingItem
            ? `Edit ${activeTab === 'provinces' ? 'Provinsi' : activeTab === 'cities' ? 'Kota' : 'Kecamatan'}`
            : `Tambah ${activeTab === 'provinces' ? 'Provinsi' : activeTab === 'cities' ? 'Kota' : 'Kecamatan'}`
        }
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false)
          setEditingItem(null)
          form.resetFields()
        }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {activeTab === 'cities' && (
            <Form.Item
              name="province_id"
              label="Provinsi"
              rules={[{ required: true }]}
            >
              <Select placeholder="Pilih Provinsi">
                {Array.isArray(provinces?.data) && provinces.data.map((province) => (
                  <Select.Option key={province.id} value={province.id}>
                    {province.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}
          {activeTab === 'districts' && (
            <Form.Item
              name="city_id"
              label="Kota"
              rules={[{ required: true }]}
            >
              <Select placeholder="Pilih Kota">
                {Array.isArray(cities?.data) && cities.data.map((city) => (
                  <Select.Option key={city.id} value={city.id}>
                    {city.name} - {city.provider_ids?.[0]?.provider_location_id}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}
          <Form.Item
            name="name"
            label="Nama"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              {editingItem ? 'Perbarui' : 'Simpan'}
            </Button>
          </Form.Item>
          </Form>
      </Modal>

      {/* Provider ID Modal */}
      <Modal
        title={`Set RajaOngkir ID - ${editingCityForProvider?.name}`}
        open={isProviderModalVisible}
        onCancel={() => {
          setIsProviderModalVisible(false)
          setEditingCityForProvider(null)
          providerForm.resetFields()
        }}
        footer={null}
      >
        <Form form={providerForm} layout="vertical" onFinish={handleProviderSubmit}>
          <Form.Item
            name="provider_name"
            label="Provider"
            initialValue="rajaongkir"
          >
            <Input disabled value="rajaongkir" />
          </Form.Item>
          <Form.Item
            name="provider_location_id"
            label="RajaOngkir City ID"
            rules={[{ required: true, message: 'City ID wajib diisi' }]}
            help="Masukkan City ID dari RajaOngkir. Anda bisa mendapatkan ID ini dari dokumentasi RajaOngkir atau API mereka."
          >
            <Input 
              placeholder="Contoh: 151 (untuk Jakarta Selatan)"
              type="number"
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button 
                type="primary" 
                htmlType="submit"
                loading={setCityProviderMutation.isLoading}
              >
                Simpan
              </Button>
              <Button onClick={() => {
                setIsProviderModalVisible(false)
                setEditingCityForProvider(null)
                providerForm.resetFields()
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

export default Locations

