<template>    
    <iframe
      :src="`/asset/pdfjs3.9/web/viewer.html?file=${encodeURIComponent(state.pdfUrl)}&showBtn=${state.showBtn}`"
      class="iframe-pdf" v-if="state.hasInit"
    >
    </iframe>
</template>
<script setup> 

const props=defineProps({
    pdfUrl:{
        type:String
    },
    /**
     * 0:隐藏操作按钮，1：展示操作按钮
     */
    showBtn:{
        type:Number
    }
})

const state=new reactive({
    ...props,
    hasInit:false
})
onMounted(() => {
  state.hasInit=true;
})

</script>
<style lang="less">
.iframe-pdf {
    width: 100%;
    height: 100%;
  }
</style>



 