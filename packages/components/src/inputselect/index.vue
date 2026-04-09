<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { Input } from 'ant-design-vue';
import { nextTick, onMounted, onBeforeUnmount, watch, onUnmounted } from 'vue';
import {debounce} from 'lodash-es'
const _this = getCurrentInstance().proxy;
const props = defineProps({
getRemoteData:Function,
onSelect:Function,
onChange:Function,
onBlur:Function,
value:String,
title:{
    type:String,
    default:'name'
},
showValue:{
    type:String,
    default:'name' 
},
hiddenFromClick:Boolean,
//在聚焦onFocus的时候,是否执行props.onChange()。默认执行props.onChange（）。如果传入false,则不执行。
isExcuteChangeEvent:{
    type:Boolean,
    default:true 
}
});
let timer = null;
const state = reactive({
value:props.value,
dataSource:[],
});
watch(()=>props.value,(newValue,oldValue)=>{
    if(newValue!==oldValue){
        state.value = newValue
    }
})
onMounted(()=>{
 try{
    _this.$el.children[0].addEventListener('keyup',keyupFunction)
 }catch(e){

 }

})
let keyupFunction = (event)=>{
    // if(event.key==='Enter'||event.keyCode===32){
        clearTimeout(timer)
        timer = setTimeout(async()=>{
            if(state.value&&state.value.length>0){
        try{
            let dataSource = await props.getRemoteData(state.value)
            if(dataSource.length>0){
                state.visible= true;
                state.dataSource = dataSource;
                if(dataSource.length===1){
                    handleLiClick(undefined,dataSource[0])
                }
            }else{
                state.visible= false;
                state.dataSource=[]
            }
        }catch(e){
            console.log(e);
        }
    }else{
        state.visible= false;
         state.dataSource=[]
    }
        },500)
        
    // }
}
onUnmounted(()=>{
    try{
    _this.$el.children[0].removeEventListener('keyup',keyupFunction)
    clearTimeout(timer)
    }catch(e){

    }
})
let inputRef = ref({})
const changeInput = async(value) =>{
    state.value = value
    props.onChange&&props.onChange(value)
}
const handleFocus = (e)=>{
    // changeInput(state.value)
    if(props.isExcuteChangeEvent){
        props.onChange&&props.onChange(state.value)
    }
}
const handleBlur = (e)=>{
    setTimeout(()=>{
        if(props.hiddenFromClick){
        props.onBlur&&props.onBlur(state.value,state.dataSource)
        return
    }
        state.visible  =false;
        props.onBlur&&props.onBlur(state.value,state.dataSource)
    },300)


}
const handleLiClick = (e,record)=>{
        state.value = record[props.showValue]; 
        state.record = record
    props.onSelect(record);
    state.visible = false;


}
const handleMouseOut = (e)=>{
    e.target.style.backgroundColor='#FFFFFF'

}
const handleMouseOver = (e) =>{
    e.target.style.backgroundColor='rgba(0,0,0,0.05)'
}
const generateLi = ()=>{
    return state.dataSource.map(item=>{
        return(
            <li
            class={state.value===item.name?'ro-input-select-item-active':'ro-input-select-item'}
            onClick={(e)=>handleLiClick(e,item)}
            onMouseover={handleMouseOver}
            onMouseout = {handleMouseOut}
            >
            {item.name}
            </li>
        )
    })

}
const render=()=>{
    return (
        <div class={'ro-input-select'}>
            <Input
            ref={inputRef}
            class={'ro-input-medium'}
            value={state.value}
            onChange={(e)=>changeInput(e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            autoComplete={'off'}
            />
            <ul
            class={`ro-input-select-list`}
            style={{display:state.visible?'block':'none'}}
            >
            {generateLi()}
            </ul>
        </div>
    )

}
</script>
<style lang='less'>
@import url('./style/index.less');
</style>
