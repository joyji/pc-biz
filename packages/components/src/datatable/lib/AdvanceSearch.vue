<template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
import {Button, Form, Modal, Transfer} from '../..'
import {PlusOutlined} from '@ant-design/icons-vue'
import SearchItem from './SearchItem'
// import useDomSize from './useDomSize';
import useKeyPress from './useKeyPress'

const { _prefix } = inject('GLOBAL_CONFIG', {})
const _this = getCurrentInstance().proxy

const props = defineProps({
  open: { type: Boolean, default: false },
  filterCols: { type: Array, required: true },
  filters: { type: Object },
  filterTemplate: { type: Object,  },
  filterItemTemplate: { type: Object, },
  dict: { type: Object, },
  adSearchRequest: { type: Function, required: true },
  adSearchFun: { type: Function, required: false },
  adSearchTerm:{type:Object},
  quickSearchRef:Object,
  filterChange:{type:[ Function,Array]},
  resetFun:Function
})

const state = reactive({
  dict:props.dict
})
watch(()=>props.dict,(newDict,oldDict)=>{
  state.dict = newDict
})
const ctaRef = ref(null)
const useForm = Form.useForm
const initialValues = ref({})
const { resetFields, validate, validateFields } = useForm(initialValues)
const transferData = computed(() => props.filterCols.map(item => ({ key: item.code, title: item.name })))
const fitCl = ref(props.filterCols.filter(fi => fi.isShow))
const visible = ref(false)
const targetKeys = ref([])
const selectedKeys = ref([])

onMounted(() => {
  const showCols = props.filterCols.filter(fi => fi.isShow)
  fitCl.value = showCols
  initInitialValues(showCols)
  targetKeys.value = showCols.map(item => item.code)
  // 目标元素
  const targetDiv = ctaRef.value
  // 创建 ResizeObserver 实例
  const resizeObserver = new ResizeObserver(entries => {
    for (let entry of entries) {
      const { width } = entry.contentRect;
      const formItems = targetDiv.querySelectorAll('.ant-form-item')
      Array.from(formItems).map(formItem => {
        if (width < 600) {
          formItem.style.width = '100%';
        } else if (width < 800) {
          formItem.style.width = '50%';
        } else if (width > 800 && width <= 1024) {
          switch (formItems.length) {
            case 1: 
              formItem.style.width = '50%';
              break;
            case 2: 
              formItem.style.width = '50%';
              break;
            default: 
              formItem.style.width = '33.3%';
              break;
          }
        } else if (width > 1024 && width <= 1280) {
          switch (formItems.length) {
            case 1: 
              formItem.style.width = '50%';
              break;
            case 2: 
              formItem.style.width = '50%';
              break;
            case 3:
              formItem.style.width = '33.3%';
              break;
            default: 
              formItem.style.width = '33.3%';
              break;
          }
        } else if (width > 1280){
          switch (formItems.length) {
            case 1: 
              formItem.style.width = '50%';
              break;
              case 2: 
              formItem.style.width = '50%';
              break;
            case 3:
              formItem.style.width = '33.3%';
              break;
            default: 
              formItem.style.width = '25%';
              break;
          }
        }
      })
    }
  });

  // 开始监听目标元素的宽度变化
  resizeObserver.observe(targetDiv);
})

// 初始化数据
const initInitialValues = (showCols) => {
  
  initialValues.value = showCols.reduce((pre, cur) => {
    const curSearchType = props.filters.find(fd => fd.bindFor === cur.code)?.comparePattern || 'Contain'
    return {...pre, [cur.code]: {__opt: curSearchType,value:props.adSearchTerm[cur.code]?.value}}
  }, {})
}
// 重置数据
const resetInitialValues = (showCols) => {
  initialValues.value = showCols.reduce((pre, cur) => {
    if (cur.code === 'edit') {
      return pre
    }
    const curSearchType = props.filters.find(fd => fd.bindFor === cur.code)?.comparePattern || 'Contain'
    return {...pre, [cur.code]: {__opt: curSearchType}}
  }, {})
}
const obtainParams = async () => {
  /**
   * 注意，区间类型是Range，值的提取规则
   * 区间值如何组织：数组？连接线？
   * **/
  validate()
    .then(() => {
      let searchValues = {}
      Object.entries(initialValues.value).forEach(item => {
        if (item[1]?.value) {
          if(item[1]?.__opt==="Range"&&(item[1]?.value[0]===null||item[1]?.value[0]===undefined)&&(item[1]?.value[1]===null||item[1]?.value[1]===undefined)){
          }else{
            searchValues = {
            ...searchValues,
            [item[0]]: {
              ...item[1],
              value: Array.isArray(item[1].value)
                ? item[1].value
                : `${item[1].value}`.trim()
            }
          }
          }
         
        }
      })
      props.adSearchRequest(searchValues)
      props.adSearchFun ? props.adSearchFun(searchValues) : null
    })
    .catch(err => {
      console.log('error', err)
    })
}
useKeyPress(['13', '108'], () => obtainParams(), { target: ctaRef.value })

const submit = () => obtainParams()
const clear = ()=>{
  const showCols = props.filterCols.filter(fi => fi.isShow)
  resetInitialValues(showCols)
  resetFields()
  nextTick(()=>{
    props.quickSearchRef&&props.quickSearchRef.value.clearSearchValue()
    props.resetFun&&props.resetFun()
  })
}
const render = () => {
  return (
      <div
          id={`${_prefix}-data-table-adSearch-container`}
          class={`${_prefix}-data-table-adSearch-container`}
          style={{ padding: !props.open||Object.keys(initialValues.value).length===0 ? '0' : '6px 20px 6px 20px' }}
          ref={ctaRef}
      >
        {
          !props.open||Object.keys(initialValues.value).length===0 ? null
            : <>
                <Form
                    model={initialValues}
                    // size="small"
                    layout="horizontal"
                    colon={true}
                    labelWrap={true}
                    labelAlign="right"
                    labelCol={{ span: 6}}
                    wrapperCol={{ span: 18 }}
                    onValuesChange={async (changedValues, allValues) => {
                      // validate()
                    }}
                    onFinish={(values) => {
                      console.log('Success:', values)
                    }}
                    onFinishFailed={(errorInfo) => {
                      console.log('Failed:', errorInfo)
                    }}
                >
                  {
                    fitCl.value.map((item, index) => {
                      return (
                          <SearchItem
                              key={item.code}
                              colItem={item}
                              dictItem={state.dict[item.code]}
                              initialValues={initialValues.value}
                              onChange={props.filterChange}
                          />
                      )
                    })
                  }
                  <div
                    class={`${_prefix}-ad-search-btns`}
                    style={{ position: 'relative', textAlign: 'right' ,width:'100%'}}
                  >
                    <Button
                      type={'secondary'}
                      htmlType='button'
                      onClick={clear}
                    >
                      重置
                    </Button>
                    &nbsp;
                    <Button
                      type='primary'
                      htmlType='button'
                      onClick={submit}
                    >
                      搜索
                    </Button>
                  </div>
                </Form>              
              </>
        }
      </div>

  )
}
</script>

<style lang="less">
.advanceSearch-transfer .ant-transfer {
  justify-content: center;
}
</style>
