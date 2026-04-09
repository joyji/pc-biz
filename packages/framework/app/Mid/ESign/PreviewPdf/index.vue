<template>    
    <component :is="renderPage"/>
</template>
<script setup lang="jsx">
import {PreviewPdf} from '@amix/components'
const props=defineProps({
    pdfUrl:{
        type:String
    },
    scale:{
        type:Number
    }
})
const renderPage=ref(null);
onMounted(() => {
    renderPage.value=<PreviewPdf pdfUrl={props.pdfUrl} scale={props.scale}></PreviewPdf>
})

</script>
<style lang="less">
@import './../../../../src/style/index.less';
</style>