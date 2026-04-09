<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['projNo']);

let _this  = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
    insThis.voList.setItemColSpan('signPremise',3)
    insThis.voList.setItemTemplate('signPremise',(text)=>{
      return <div style={{width:'100%'}}><TextArea onChange={value=>insThis.voList.setValue('signPremise',value)} readOnly={true}value={text} showAll={true}  customLength={2000}/></div>
})
  
}

const _render = () => {
  return (
      <Fieldset legend="评审结论表">
        <DetailInfo
            dataFormId="contractledger-ReviewConclusionInfo"
            formReady={formReady}
            contextPath="after"
            params={{ projNo: props.projNo }}
            reading={true}
        />
      </Fieldset>
  )
}
</script>