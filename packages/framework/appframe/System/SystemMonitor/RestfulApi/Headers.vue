<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Form, Input} from 'ant-design-vue';


let _this  = getCurrentInstance().proxy
const props = defineProps({
  headersReady: Function,
  data: Array
})

const formRef = ref(null)
const state = reactive({})


onMounted(() => {
  props.headersReady && props.headersReady(_this);
})

const getFormData = () => {
  return new Promise((resolve, reject) => {
    const fields = props.data.map((header, index) => {
      return header.name;
    })
    formRef.value.scrollToField(fields)
    resolve(formRef.value.getFieldsValue(fields));
    // formRef.scrollToField(fields, {}, (errors, values) => {
    //     if (errors) {
    //         reject(errors, values)
    //     } else {
    //         resolve(form.getFieldsValue(fields));
    //     }
    // })
  })

}

const render = () => {
  return (
      <div>
        <Form
            ref={formRef}
            layout='horizontal'
            labelCol={{span: 8}}
            wrapperCol={{span: 8}}
        >
          {
            props.data.map((header) => {
              return (
                  <Form.Item
                      name={header.name}
                      label={header.name}
                      colon={true}
                      rules={[{required: header.required, message: "please input"}]}
                  >
                    <Input placeholder={header.defaultValue}/>
                  </Form.Item>
              )
            })
          }
        </Form>
      </div>
  )
}
</script>

<style lang="less">
</style>
