<template>
    <component :is='render'></component>
</template>
<script setup lang="jsx">

const props = defineProps({
  value: {
    type: Array,
    default: () => []
  },
  onChange: {
    type: Function,
    default: () => {}
  },
  decimalDigits: {
    type: Object
  },
  //是否只读
  readOnly:{
    type:Boolean
  }
})
const state = reactive({
  v: props.value
})

watch(
  () => props.value,
  (newValue, oldValue) => {
    if(!newValue.length){
      state.v = []
      return;
    }
    if (newValue !== oldValue) {
      state.v = newValue
    }
  }
)

onMounted(() => {
})

const render = () => {
  return (
        <div style={{display:'flex'}}>
            <InputNumber
                controls={false}
                // addonAfter="万元"
                style={{
                  width: "calc(50% - 15px)",
                  height: '32px',
                  textAlign: 'center',
                  borderRight: 0
                }}
                placeholder="最小值"
                value={state.v?.[0]}
                onChange={(e) => {
                  const va = [e, state.v?.[1]]
                  state.v = va
                  props.onChange(va)
                }}
                readonly={props.readOnly}
            />
            <Input
                style={{
                  width: '30px',
                  height: '32px',

                  pointerEvents: 'none',
                  background: '#fff',

                  position: 'relative',
                  bottom: '0.5px',
                  textAlign: 'center'
                }}
                placeholder="~"
                disabled
            />
            <InputNumber
                controls={false}
                // addonAfter="万元"
                style={{
                  width: "calc(50% - 15px)",
                  height: '32px',
                  borderLeft: 0,
                  textAlign: 'center'
                }}
                placeholder="最大值"
                value={state.v?.[1]}
                onChange={(e) => {
                  const va = [state.v?.[0], e]
                  state.v = va
                  props.onChange(va)
                }}
                readonly={props.readOnly}
            />
        </div>
  )
}
</script>

<style lang="less">
</style>
