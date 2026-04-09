<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Checkbox} from 'ant-design-vue'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  data: Object,
  onValuesChange: Function
})

const data = reactive({...props.data})

const state = reactive({})

onMounted(() => {
})

watch(data, (newValue, oldValue) => {
  props.onValuesChange(newValue)
})

const formItemLayout = {
  labelCol: {
    xs: {span: 24},
    sm: {span: 8}
  },
  wrapperCol: {
    xs: {span: 24},
    sm: {span: 16}
  }
}

const render = () => {
  return (
      <Form model={data}>
        <FormItem
            {...formItemLayout}
            label={langData.base.appframe.showCase.mail}
            name='email'
            rules={[
              {type: 'email', message: langData.base.appframe.showCase.emailAddressFormatIsNotCorrect},
              {required: true, message: langData.base.appframe.showCase.theRequired}
            ]}
        >
          <Row gutter={8}>
            <Col span={16}>
              <Input vModel:value={data.email}/>
            </Col>
          </Row>
        </FormItem>
        <FormItem
            {...formItemLayout}
            label={langData.base.appframe.showCase.userId}
            name='code'
            rules={[
              {required: true, message: langData.base.appframe.showCase.theRequired, whitespace: true}
            ]}
        >
          <Row gutter={8}>
            <Col span={10}>
              <Input vModel:value={data.code}/>
            </Col>
          </Row>
        </FormItem>
        <FormItem
            {...formItemLayout}
            label={langData.base.appframe.showCase.userId}
            name='name'
            rules={[
              {required: true, message: langData.base.appframe.showCase.theRequired, whitespace: true}
            ]}
        >
          <Row gutter={8}>
            <Col span={12}>
              <Input vModel:value={data.name}/>
            </Col>
          </Row>
        </FormItem>
        <FormItem
            {...formItemLayout}
            label={langData.base.appframe.showCase.englishName}
            name='engName'
        >
          <Row gutter={8}>
            <Col span={12}>
              <Input vModel:value={data.engName}/>
            </Col>
          </Row>
        </FormItem>
        <FormItem
            {...formItemLayout}
            label={langData.base.appframe.showCase.gender}
            name='gender'
        >
          <Row gutter={8}>
            <Col span={16}>
              <RadioGroup vModel:value={data.gender}>
                <Radio value="1">{langData.base.appframe.showCase.male}</Radio>
                <Radio value="2">{langData.base.appframe.showCase.female}</Radio>
                <Radio value="3">{langData.base.appframe.showCase.unknownGender}</Radio>
              </RadioGroup>
            </Col>
          </Row>
        </FormItem>
        <FormItem
            {...formItemLayout}
            label={langData.base.appframe.showCase.dateOfBirth}
            name='birth'
        >
          <Row gutter={8}>
            <Col span={8}>
              <DatePicker vModel:value={data.birth}/>
            </Col>
          </Row>
        </FormItem>
        <FormItem
            {...formItemLayout}
            label={langData.base.appframe.showCase.height}
            name='height'
        >
          <Row gutter={8}>
            <Col span={8}>
              <Input vModel:value={data.height} addonAfter={<span>CM</span>}/>
            </Col>
          </Row>
        </FormItem>
        <FormItem
            {...formItemLayout}
            label={langData.base.appframe.showCase.weight}
            name='weight'

        >
          <Row gutter={8}>
            <Col span={14}>
              <InputNumber
                  vModel:value={data.weight}
                  formatter={value => `${value} KG`}
                  parser={value => value.replace(' KG', '')}
              />
            </Col>
          </Row>
        </FormItem>
        <FormItem
            {...formItemLayout}
            label={langData.base.appframe.showCase.hobby}
            name='hobby'
        >
          <Checkbox.Group vModel:value={data.hobby}>
            <Row>
              <Col span={6}><Checkbox value="HOB1">{langData.base.appframe.showCase.swimming}</Checkbox></Col>
              <Col span={6}><Checkbox value="HOB2">{langData.base.appframe.showCase.football}</Checkbox></Col>
              <Col span={6}><Checkbox value="HOB3">{langData.base.appframe.showCase.basketball}</Checkbox></Col>
              <Col span={6}><Checkbox value="HOB4">{langData.base.appframe.showCase.running}</Checkbox></Col>
              <Col span={6}><Checkbox value="HOB5">{langData.base.appframe.showCase.outdoor}</Checkbox></Col>
              <Col span={6}><Checkbox value="HOB6">{langData.base.appframe.showCase.mountainClimbing}</Checkbox></Col>
              <Col span={6}><Checkbox value="HOB7">{langData.base.appframe.showCase.rockClimbing}</Checkbox></Col>
            </Row>
          </Checkbox.Group>
        </FormItem>
      </Form>
  )
}
</script>

<style lang="less">
</style>
