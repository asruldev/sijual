import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import {
  Tabs,
  Form,
  Input,
  Button,
  Card,
  message,
  Space,
  Table,
  Popconfirm,
  Modal,
  Select,
  Divider,
  Switch,
  Checkbox,
  Typography,
  ColorPicker,
} from 'antd'

const { Text } = Typography
import {
  SaveOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import {
  getSettings,
  updateGeneralSettings,
  updatePaymentSettings,
  updateShippingSettings,
  updateEmailSettings,
  updateStorageSettings,
  getAdmins,
  createAdmin,
  updateAdmin,
  deleteAdmin,
  getCities,
} from '../services/adminApi'

const { TextArea } = Input

const Settings = () => {
  const [generalForm] = Form.useForm()
  const [paymentForm] = Form.useForm()
  const [shippingForm] = Form.useForm()
  const [emailForm] = Form.useForm()
  const [storageForm] = Form.useForm()
  const [adminForm] = Form.useForm()
  const [isAdminModalVisible, setIsAdminModalVisible] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState(null)
  const queryClient = useQueryClient()

  // Fetch cities for shipping origin city selection
  const { data: citiesData } = useQuery(
    'cities',
    () => getCities().then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    })),
    { staleTime: 5 * 60 * 1000 } // Cache for 5 minutes
  )

  const { data: settings } = useQuery(
    'settings',
    () => getSettings().then(res => {
      // Backend returns: { data: { settings: { general: {...}, ... } } }
      return res.data.data || res.data
    })
  )

  // Update forms when settings data is loaded
  useEffect(() => {
    if (settings) {
      // Handle structure: res.data.data = { settings: { general: {...}, ... } }
      const settingsData = settings.settings || settings
      
      if (settingsData.general) {
        // Parse JSON values if needed
        const generalData = {}
        Object.keys(settingsData.general).forEach(key => {
          try {
            const value = settingsData.general[key]
            // Handle maintenance_mode as boolean
            if (key === 'maintenance_mode') {
              generalData[key] = value === 'true' || value === true
            } else {
              generalData[key] = value && typeof value === 'string' && (value.startsWith('{') || value.startsWith('[')) 
                ? JSON.parse(value) 
                : value
            }
          } catch {
            generalData[key] = settingsData.general[key]
          }
        })
        generalForm.setFieldsValue(generalData)
      }
      
      if (settingsData.payment) {
        const paymentData = {}
        Object.keys(settingsData.payment).forEach(key => {
          try {
            const value = settingsData.payment[key]
            // Handle boolean fields
            if (key === 'xendit_enabled' || key === 'midtrans_enabled' || key === 'qris_enabled') {
              paymentData[key] = value === 'true' || value === true
            } else if (key === 'bank_accounts') {
              // Parse bank_accounts as JSON string or keep as is if already array
              if (typeof value === 'string' && (value.startsWith('[') || value.startsWith('{'))) {
                try {
                  paymentData[key] = JSON.parse(value)
                  // Convert back to formatted JSON string for TextArea display
                  paymentData[key] = JSON.stringify(paymentData[key], null, 2)
                } catch {
                  paymentData[key] = value
                }
              } else if (Array.isArray(value)) {
                paymentData[key] = JSON.stringify(value, null, 2)
              } else {
                paymentData[key] = value
              }
            } else if (value && typeof value === 'string' && (value.startsWith('{') || value.startsWith('['))) {
              paymentData[key] = JSON.parse(value)
            } else {
              paymentData[key] = value
            }
          } catch {
            paymentData[key] = settingsData.payment[key]
          }
        })
        paymentForm.setFieldsValue(paymentData)
      }
      
      if (settingsData.shipping) {
        const shippingData = {}
        Object.keys(settingsData.shipping).forEach(key => {
          try {
            const value = settingsData.shipping[key]
            shippingData[key] = value && typeof value === 'string' && (value.startsWith('{') || value.startsWith('[')) 
              ? JSON.parse(value) 
              : value
          } catch {
            shippingData[key] = settingsData.shipping[key]
          }
        })
        // Convert origin_city_id to integer if it exists
        if (shippingData.shipping_origin_city_id) {
          shippingData.shipping_origin_city_id = parseInt(shippingData.shipping_origin_city_id)
        }
        // Convert shipping_api_enabled to boolean
        if (shippingData.shipping_api_enabled !== undefined) {
          shippingData.shipping_api_enabled = shippingData.shipping_api_enabled === 'true' || shippingData.shipping_api_enabled === true
        }
        // Backward compatibility: map old shipping_api_key to shipping_cost_api_key if new field doesn't exist
        if (!shippingData.shipping_cost_api_key && shippingData.shipping_api_key) {
          shippingData.shipping_cost_api_key = shippingData.shipping_api_key
        }
        // Parse shipping_enabled_couriers and shipping_enabled_services from JSON strings
        if (shippingData.shipping_enabled_couriers) {
          try {
            shippingData.shipping_enabled_couriers = typeof shippingData.shipping_enabled_couriers === 'string' 
              ? JSON.parse(shippingData.shipping_enabled_couriers)
              : shippingData.shipping_enabled_couriers
          } catch {
            shippingData.shipping_enabled_couriers = []
          }
        }
        if (shippingData.shipping_enabled_services) {
          try {
            const parsed = typeof shippingData.shipping_enabled_services === 'string'
              ? JSON.parse(shippingData.shipping_enabled_services)
              : shippingData.shipping_enabled_services
            
            // Ensure all values are arrays
            if (typeof parsed === 'object' && parsed !== null) {
              const normalized = {}
              Object.keys(parsed).forEach(key => {
                normalized[key] = Array.isArray(parsed[key]) ? parsed[key] : []
              })
              shippingData.shipping_enabled_services = normalized
            } else {
              shippingData.shipping_enabled_services = {}
            }
          } catch {
            shippingData.shipping_enabled_services = {}
          }
        } else {
          shippingData.shipping_enabled_services = {}
        }
        shippingForm.setFieldsValue(shippingData)
      }
      
      if (settingsData.email) {
        const emailData = {}
        Object.keys(settingsData.email).forEach(key => {
          emailData[key] = settingsData.email[key]
        })
        emailForm.setFieldsValue(emailData)
      }
      
      if (settingsData.storage) {
        const storageData = {}
        Object.keys(settingsData.storage).forEach(key => {
          try {
            const value = settingsData.storage[key]
            storageData[key] = value && typeof value === 'string' && (value.startsWith('{') || value.startsWith('[')) 
              ? JSON.parse(value) 
              : value
          } catch {
            storageData[key] = settingsData.storage[key]
          }
        })
        storageForm.setFieldsValue(storageData)
      }
    }
  }, [settings, generalForm, paymentForm, shippingForm, emailForm, storageForm])

  const { data: admins } = useQuery(
    'admins',
    () => getAdmins().then(res => ({
      data: res.data.data || [],
      pagination: res.data.meta || {}
    }))
  )

  const updateGeneralMutation = useMutation(updateGeneralSettings, {
    onSuccess: () => {
      message.success('Pengaturan umum berhasil diperbarui!')
      queryClient.invalidateQueries('settings')
    },
  })

  const updatePaymentMutation = useMutation(updatePaymentSettings, {
    onSuccess: () => {
      message.success('Pengaturan pembayaran berhasil diperbarui!')
      queryClient.invalidateQueries('settings')
    },
  })

  const updateShippingMutation = useMutation(updateShippingSettings, {
    onSuccess: () => {
      message.success('Pengaturan pengiriman berhasil diperbarui!')
      queryClient.invalidateQueries('settings')
    },
  })

  const updateEmailMutation = useMutation(updateEmailSettings, {
    onSuccess: () => {
      message.success('Pengaturan email berhasil diperbarui!')
      queryClient.invalidateQueries('settings')
    },
  })

  const updateStorageMutation = useMutation(updateStorageSettings, {
    onSuccess: () => {
      message.success('Pengaturan storage berhasil diperbarui!')
      queryClient.invalidateQueries('settings')
    },
  })

  const createAdminMutation = useMutation(createAdmin, {
    onSuccess: () => {
      message.success('Admin berhasil dibuat!')
      setIsAdminModalVisible(false)
      adminForm.resetFields()
      queryClient.invalidateQueries('admins')
    },
  })

  const updateAdminMutation = useMutation(
    ({ id, data }) => updateAdmin(id, data),
    {
      onSuccess: () => {
        message.success('Admin berhasil diperbarui!')
        setIsAdminModalVisible(false)
        setEditingAdmin(null)
        adminForm.resetFields()
        queryClient.invalidateQueries('admins')
      },
    }
  )

  const deleteAdminMutation = useMutation(deleteAdmin, {
    onSuccess: () => {
      message.success('Admin berhasil dihapus!')
      queryClient.invalidateQueries('admins')
    },
  })

  const handleGeneralSubmit = (values) => {
    updateGeneralMutation.mutate(values)
  }

  const handlePaymentSubmit = (values) => {
    const formattedValues = { ...values }
    
    // Parse bank_accounts if it's a JSON string
    if (formattedValues.bank_accounts && typeof formattedValues.bank_accounts === 'string') {
      try {
        formattedValues.bank_accounts = JSON.parse(formattedValues.bank_accounts)
      } catch (e) {
        // If parsing fails, keep as string or set to empty array
        formattedValues.bank_accounts = []
      }
    }
    
    updatePaymentMutation.mutate(formattedValues)
  }

  const handleShippingSubmit = (values) => {
    // Ensure shipping_enabled_services is in correct format (object with courier codes as keys)
    const formattedValues = { ...values }
    
    // Get current value from form if not in values (fallback)
    if (!formattedValues.shipping_enabled_services) {
      formattedValues.shipping_enabled_services = shippingForm.getFieldValue('shipping_enabled_services') || {}
    }
    
    // If shipping_enabled_services is already an object, keep it
    // Otherwise, ensure it's properly formatted
    if (formattedValues.shipping_enabled_services && typeof formattedValues.shipping_enabled_services === 'object') {
      // Remove empty arrays (couriers with no enabled services)
      const cleanedServices = {}
      Object.keys(formattedValues.shipping_enabled_services).forEach(courierCode => {
        const services = formattedValues.shipping_enabled_services[courierCode]
        if (Array.isArray(services) && services.length > 0) {
          cleanedServices[courierCode] = services
        }
      })
      formattedValues.shipping_enabled_services = Object.keys(cleanedServices).length > 0 ? cleanedServices : {}
    } else {
      // If not an object, initialize as empty object
      formattedValues.shipping_enabled_services = {}
    }
    
    console.log('Submitting shipping settings:', formattedValues)
    updateShippingMutation.mutate(formattedValues)
  }

  const handleEmailSubmit = (values) => {
    updateEmailMutation.mutate(values)
  }

  const handleStorageSubmit = (values) => {
    updateStorageMutation.mutate(values)
  }

  const handleAdminSubmit = (values) => {
    if (editingAdmin) {
      updateAdminMutation.mutate({ id: editingAdmin.id, data: values })
    } else {
      createAdminMutation.mutate(values)
    }
  }

  const adminColumns = [
    { title: 'Nama', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    {
      title: 'Aksi',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingAdmin(record)
              setIsAdminModalVisible(true)
              adminForm.setFieldsValue(record)
            }}
          >
            Edit
          </Button>
          <Popconfirm
            title="Hapus admin ini?"
            onConfirm={() => deleteAdminMutation.mutate(record.id)}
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
      <h1>Pengaturan</h1>
      
      <Tabs
        defaultActiveKey="general"
        items={[
          {
            key: 'general',
            label: 'Umum',
            children: (
              <Card>
                <Form
                  form={generalForm}
                  layout="vertical"
                  onFinish={handleGeneralSubmit}
                >
                  <Form.Item name="site_name" label="Nama Situs">
                    <Input />
                  </Form.Item>
                  <Form.Item name="site_description" label="Deskripsi Situs">
                    <TextArea rows={4} />
                  </Form.Item>
                  <Form.Item name="site_logo" label="Logo Situs (URL)">
                    <Input placeholder="https://..." />
                  </Form.Item>
                  <Form.Item name="site_favicon" label="Favicon (URL)">
                    <Input placeholder="https://..." />
                  </Form.Item>
                  
                  <Divider>Kontak</Divider>
                  <Form.Item name="contact_address" label="Alamat Kontak">
                    <TextArea rows={2} placeholder="Jl. Contoh No. 123, Jakarta Selatan, DKI Jakarta 12345" />
                  </Form.Item>
                  <Form.Item name="contact_email" label="Email Kontak">
                    <Input type="email" placeholder="contact@belajarexpress.com" />
                  </Form.Item>
                  <Form.Item name="contact_phone" label="Telepon Kontak">
                    <Input placeholder="+62 812-3456-7890" />
                  </Form.Item>
                  
                  <Divider>Warna Tema</Divider>
                  <Form.Item
                    name="primary_color"
                    label="Warna Primer"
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
                    name="primary_hover"
                    label="Warna Primer (Hover)"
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
                    name="primary_light"
                    label="Warna Primer (Light)"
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
                    name="secondary_color"
                    label="Warna Sekunder"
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
                  
                  <Divider>Lainnya</Divider>
                  <Form.Item 
                    name="maintenance_mode" 
                    label="Mode Maintenance"
                    valuePropName="checked"
                    getValueFromEvent={(checked) => checked ? 'true' : 'false'}
                    normalize={(value) => {
                      if (value === 'true' || value === true) return true;
                      return false;
                    }}
                  >
                    <Switch />
                  </Form.Item>
                  
                  <Form.Item>
                    <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
                      Simpan
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            ),
          },
          {
            key: 'payment',
            label: 'Pembayaran',
            children: (
              <Card>
                <Form
                  form={paymentForm}
                  layout="vertical"
                  onFinish={handlePaymentSubmit}
                >
                  <Form.Item name="payment_methods" label="Metode Pembayaran">
                    <Input placeholder="bank_transfer, e_wallet, cod" />
                  </Form.Item>
                  <Form.Item name="default_payment_method" label="Metode Pembayaran Default">
                    <Select placeholder="Pilih metode pembayaran default">
                      <Select.Option value="bank_transfer">Bank Transfer</Select.Option>
                      <Select.Option value="e_wallet">E-Wallet</Select.Option>
                      <Select.Option value="cod">Cash on Delivery</Select.Option>
                    </Select>
                  </Form.Item>
                  
                  <Divider>Bank Transfer</Divider>
                  <Form.Item 
                    name="bank_accounts" 
                    label="Rekening Bank"
                    help='Masukkan data rekening bank dalam format JSON array. Contoh: [{"bank_name":"BCA","account_number":"1234567890","account_name":"PT Belajar Express"}]'
                  >
                    <TextArea 
                      rows={6} 
                      placeholder='[{"bank_name":"BCA","account_number":"1234567890","account_name":"PT Belajar Express"},{"bank_name":"Mandiri","account_number":"0987654321","account_name":"PT Belajar Express"}]'
                    />
                  </Form.Item>
                  
                  <Divider>QRIS</Divider>
                  <Form.Item 
                    name="qris_enabled" 
                    label="Aktifkan QRIS"
                    valuePropName="checked"
                    getValueFromEvent={(checked) => checked ? 'true' : 'false'}
                    normalize={(value) => {
                      if (value === 'true' || value === true) return true;
                      return false;
                    }}
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item name="qris_code" label="QRIS Code">
                    <Input placeholder="Masukkan kode QRIS" />
                  </Form.Item>
                  <Form.Item name="qris_image_url" label="QRIS Image URL">
                    <Input placeholder="https://..." />
                  </Form.Item>
                  <Form.Item name="qris_merchant_name" label="Nama Merchant QRIS">
                    <Input placeholder="Nama merchant untuk QRIS" />
                  </Form.Item>
                  
                  <Divider>Xendit</Divider>
                  <Form.Item 
                    name="xendit_enabled" 
                    label="Aktifkan Xendit"
                    valuePropName="checked"
                    getValueFromEvent={(checked) => checked ? 'true' : 'false'}
                    normalize={(value) => {
                      if (value === 'true' || value === true) return true;
                      return false;
                    }}
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item name="xendit_api_key" label="Xendit API Key">
                    <Input.Password placeholder="Masukkan Xendit API Key" />
                  </Form.Item>
                  <Form.Item name="xendit_public_key" label="Xendit Public Key">
                    <Input.Password placeholder="Masukkan Xendit Public Key" />
                  </Form.Item>
                  <Form.Item name="xendit_webhook_token" label="Xendit Webhook Token">
                    <Input.Password placeholder="Masukkan Xendit Webhook Token" />
                  </Form.Item>
                  <Form.Item name="xendit_environment" label="Environment">
                    <Select placeholder="Pilih environment">
                      <Select.Option value="sandbox">Sandbox</Select.Option>
                      <Select.Option value="production">Production</Select.Option>
                    </Select>
                  </Form.Item>
                  
                  <Divider>Midtrans</Divider>
                  <Form.Item 
                    name="midtrans_enabled" 
                    label="Aktifkan Midtrans"
                    valuePropName="checked"
                    getValueFromEvent={(checked) => checked ? 'true' : 'false'}
                    normalize={(value) => {
                      if (value === 'true' || value === true) return true;
                      return false;
                    }}
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item name="midtrans_server_key" label="Midtrans Server Key">
                    <Input.Password placeholder="Masukkan Midtrans Server Key" />
                  </Form.Item>
                  <Form.Item name="midtrans_client_key" label="Midtrans Client Key">
                    <Input.Password placeholder="Masukkan Midtrans Client Key" />
                  </Form.Item>
                  <Form.Item name="midtrans_environment" label="Environment">
                    <Select placeholder="Pilih environment">
                      <Select.Option value="sandbox">Sandbox</Select.Option>
                      <Select.Option value="production">Production</Select.Option>
                    </Select>
                  </Form.Item>
                  
                  <Form.Item>
                    <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
                      Simpan
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            ),
          },
          {
            key: 'shipping',
            label: 'Pengiriman',
            children: (
              <Card>
                  <Form
                  form={shippingForm}
                  layout="vertical"
                  onFinish={handleShippingSubmit}
                >
                  <Divider>Pengaturan API Komerce</Divider>
                  
                  <Form.Item 
                    name="shipping_api_enabled" 
                    label="Aktifkan API Komerce"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  
                  <Form.Item 
                    name="shipping_cost_api_key" 
                    label="API Key Komerce (Shipping Cost)"
                    help="API Key untuk menghitung biaya pengiriman dari collaborator.komerce.id"
                  >
                    <Input.Password placeholder="Masukkan API Key untuk Shipping Cost" />
                  </Form.Item>
                  
                  <Form.Item 
                    name="shipping_delivery_api_key" 
                    label="API Key Komerce (Shipping Delivery)"
                    help="API Key untuk tracking pengiriman dari collaborator.komerce.id"
                  >
                    <Input.Password placeholder="Masukkan API Key untuk Shipping Delivery" />
                  </Form.Item>
                  
                  <Divider>Origin (Kota Asal Pengiriman)</Divider>
                  
                  <Form.Item 
                    name="shipping_origin_city_id" 
                    label="Kota Asal (Origin)"
                    help="Pilih kota asal pengiriman (gudang/warehouse) untuk menghitung ongkir. Kota ini akan digunakan sebagai titik awal perhitungan biaya pengiriman."
                    rules={[{ required: true, message: 'Kota asal harus dipilih' }]}
                  >
                    <Select
                      showSearch
                      placeholder="Pilih kota asal pengiriman"
                      optionFilterProp="children"
                      filterOption={(input, option) =>
                        (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      allowClear
                    >
                      {citiesData?.data?.map((city) => (
                        <Select.Option key={city.id} value={city.id}>
                          {city.name} -
                          {city.provider_ids?.[0]?.provider_location_id}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                  
                  <Divider>Kurir dan Layanan yang Diaktifkan</Divider>
                  
                  <Form.Item
                    name="shipping_enabled_couriers"
                    label="Kurir yang Diaktifkan"
                    help="Pilih kurir yang akan ditampilkan ke customer"
                  >
                    <Checkbox.Group
                      options={[
                        { label: 'JNE', value: 'jne' },
                        { label: 'TIKI', value: 'tiki' },
                        { label: 'POS Indonesia', value: 'pos' },
                        { label: 'J&T Express', value: 'jnt' },
                        { label: 'SiCepat', value: 'sicepat' },
                        { label: 'Wahana', value: 'wahana' },
                        { label: 'Ninja Express', value: 'ninja' },
                        { label: 'Lion Parcel', value: 'lion' },
                      ]}
                    />
                  </Form.Item>

                  <Form.Item
                    name="shipping_enabled_services"
                    label="Layanan yang Diaktifkan per Kurir"
                    help="Pilih layanan yang akan ditampilkan untuk setiap kurir. Bisa memilih lebih dari satu layanan. Kosongkan untuk menampilkan semua layanan."
                    initialValue={{}}
                  >
                    <Form.Item shouldUpdate={(prevValues, currentValues) => 
                      prevValues.shipping_enabled_couriers !== currentValues.shipping_enabled_couriers ||
                      prevValues.shipping_enabled_services !== currentValues.shipping_enabled_services
                    } noStyle>
                      {({ getFieldValue, setFieldsValue }) => {
                        const enabledCouriers = getFieldValue('shipping_enabled_couriers') || []
                        const enabledServices = getFieldValue('shipping_enabled_services') || {}
                        
                        // Service options per courier
                        const serviceOptionsByCourier = {
                          'jne': [
                            { label: 'REG (Reguler)', value: 'reg' },
                            { label: 'OKE (Ongkos Kirim Ekonomis)', value: 'oke' },
                            { label: 'YES (Yakin Esok Sampai)', value: 'yes' },
                          ],
                          'tiki': [
                            { label: 'REG (Regular Service)', value: 'reg' },
                            { label: 'ECO (Economy Service)', value: 'eco' },
                            { label: 'ONS (Over Night Service)', value: 'ons' },
                          ],
                          'pos': [
                            { label: 'Paket Kilat Khusus', value: 'reg' },
                            { label: 'Paketpos', value: 'paket' },
                            { label: 'Express Next Day', value: 'express' },
                          ],
                          'jnt': [
                            { label: 'EZ (Regular)', value: 'ez' },
                            { label: 'REG (Reguler)', value: 'reg' },
                          ],
                          'sicepat': [
                            { label: 'REG (Reguler)', value: 'reg' },
                            { label: 'HALU (Hari Libur)', value: 'halu' },
                          ],
                          'wahana': [
                            { label: 'Reguler', value: 'reg' },
                          ],
                          'ninja': [
                            { label: 'Reguler', value: 'reg' },
                          ],
                          'lion': [
                            { label: 'Reguler', value: 'reg' },
                          ],
                        }

                        const handleServiceChange = (courierCode, checkedValues) => {
                          // Get current value from form
                          const currentServices = shippingForm.getFieldValue('shipping_enabled_services') || {}
                          const newEnabledServices = {
                            ...currentServices,
                            [courierCode]: Array.isArray(checkedValues) ? checkedValues : []
                          }
                          
                          // Update form field value - this ensures it's saved
                          shippingForm.setFieldsValue({
                            shipping_enabled_services: newEnabledServices
                          })
                          
                          // Also update using setFieldsValue from shouldUpdate context
                          setFieldsValue({
                            shipping_enabled_services: newEnabledServices
                          })
                          
                          console.log('Updated enabled services:', newEnabledServices)
                        }

                        return (
                          <Space direction="vertical" style={{ width: '100%' }} size="middle">
                              {enabledCouriers.map(courierCode => {
                                const courierName = {
                                  'jne': 'JNE',
                                  'tiki': 'TIKI',
                                  'pos': 'POS Indonesia',
                                  'jnt': 'J&T Express',
                                  'sicepat': 'SiCepat',
                                  'wahana': 'Wahana',
                                  'ninja': 'Ninja Express',
                                  'lion': 'Lion Parcel',
                                }[courierCode] || courierCode.toUpperCase()

                                const services = serviceOptionsByCourier[courierCode] || [
                                  { label: 'Reguler', value: 'reg' }
                                ]

                                const selectedServices = Array.isArray(enabledServices[courierCode]) 
                                  ? enabledServices[courierCode] 
                                  : []

                                return (
                                  <div key={courierCode} style={{ marginBottom: 16, padding: '12px', border: '1px solid #d9d9d9', borderRadius: '4px' }}>
                                    <Text strong style={{ display: 'block', marginBottom: 8 }}>{courierName}</Text>
                                    <Checkbox.Group
                                      options={services}
                                      value={selectedServices}
                                      onChange={(checkedValues) => handleServiceChange(courierCode, checkedValues)}
                                      style={{ display: 'block' }}
                                    />
                                  </div>
                                )
                              })}
                              {enabledCouriers.length === 0 && (
                                <Text type="secondary">Pilih kurir terlebih dahulu untuk mengatur layanan</Text>
                              )}
                            </Space>
                        )
                      }}
                    </Form.Item>
                  </Form.Item>
                  
                  <Form.Item>
                    <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
                      Simpan
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            ),
          },
          {
            key: 'email',
            label: 'Email',
            children: (
              <Card>
                <Form
                  form={emailForm}
                  layout="vertical"
                  onFinish={handleEmailSubmit}
                >
                  <Form.Item name="smtp_host" label="SMTP Host">
                    <Input />
                  </Form.Item>
                  <Form.Item name="smtp_port" label="SMTP Port">
                    <Input type="number" />
                  </Form.Item>
                  <Form.Item name="smtp_user" label="SMTP User">
                    <Input />
                  </Form.Item>
                  <Form.Item name="smtp_password" label="SMTP Password">
                    <Input.Password />
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
                      Simpan
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            ),
          },
          {
            key: 'storage',
            label: 'Storage',
            children: (
              <Card>
                <Form
                  form={storageForm}
                  layout="vertical"
                  onFinish={handleStorageSubmit}
                >
                  <Form.Item name="storage_type" label="Tipe Storage" rules={[{ required: true }]}>
                    <Select placeholder="Pilih tipe storage">
                      <Select.Option value="local">Local Storage</Select.Option>
                      <Select.Option value="s3">AWS S3</Select.Option>
                    </Select>
                  </Form.Item>
                  
                  <Divider>Local Storage</Divider>
                  <Form.Item name="local_upload_dir" label="Upload Directory">
                    <Input placeholder="Path untuk menyimpan file" />
                  </Form.Item>
                  <Form.Item name="local_base_url" label="Base URL">
                    <Input placeholder="https://siapi.asrul.dev" />
                  </Form.Item>
                  
                  <Divider>AWS S3</Divider>
                  <Form.Item name="s3_bucket" label="S3 Bucket">
                    <Input />
                  </Form.Item>
                  <Form.Item name="s3_region" label="S3 Region">
                    <Input placeholder="us-east-1" />
                  </Form.Item>
                  <Form.Item name="s3_access_key_id" label="Access Key ID">
                    <Input />
                  </Form.Item>
                  <Form.Item name="s3_secret_access_key" label="Secret Access Key">
                    <Input.Password />
                  </Form.Item>
                  
                  <Form.Item>
                    <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
                      Simpan
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            ),
          },
          {
            key: 'admins',
            label: 'Admin',
            children: (
              <Card>
                <div style={{ marginBottom: 16 }}>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => {
                      setEditingAdmin(null)
                      setIsAdminModalVisible(true)
                      adminForm.resetFields()
                    }}
                  >
                    Tambah Admin
                  </Button>
                </div>
                <Table
                  columns={adminColumns}
                  dataSource={Array.isArray(admins?.data) ? admins.data : []}
                  rowKey="id"
                />
              </Card>
            ),
          },
        ]}
      />

      <Modal
        title={editingAdmin ? 'Edit Admin' : 'Tambah Admin'}
        open={isAdminModalVisible}
        onCancel={() => {
          setIsAdminModalVisible(false)
          setEditingAdmin(null)
          adminForm.resetFields()
        }}
        footer={null}
      >
        <Form
          form={adminForm}
          layout="vertical"
          onFinish={handleAdminSubmit}
        >
          <Form.Item
            name="name"
            label="Nama"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, type: 'email' }]}
          >
            <Input />
          </Form.Item>
          {!editingAdmin && (
            <Form.Item
              name="password"
              label="Password"
              rules={[{ required: true }]}
            >
              <Input.Password />
            </Form.Item>
          )}
          <Form.Item>
            <Button type="primary" htmlType="submit">
              {editingAdmin ? 'Perbarui' : 'Simpan'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Settings

