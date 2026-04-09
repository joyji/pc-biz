<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
风险探测器
</docs>
<template>
    <component :is="renderDetector"/>
</template>
<script setup lang="jsx">
import { Detector } from '../../components';
    const  renderDetector=()=>{

    // const detcReady = (detc) => {
    //     this.detc = detc;
    // };
    // const doCallback = (ret) =>{
    //     if(ret){
    //         Notify.success('检查通过');
    //     }else{
    //         Notify.error('检查未通过');
    //     }
    // }
    return(
        <div>风险探测器</div>
        // <Detector 
        //     code={"DemoCheck"}
		// 	param={{"objectType": 'customer', "customerId": "P001"}}
		// 	detcReady={detcReady}
		// 	autoStart={false}
		// 	callback={doCallback}
        // />
    )
}
</script>