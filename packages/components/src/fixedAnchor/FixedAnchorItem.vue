<template>
    <component :is='render'></component>
</template>
  
  <script setup lang='jsx'>

  import { nextTick, onMounted, onUpdated, watch } from 'vue';
  
  
  const _this = getCurrentInstance().proxy;
  const props = defineProps({
      id:String,
      name:String,
      icon:String,
      activeIcon:String,
      onClick:Function,
      style:Object,
      defaultOpen:{
        type:Boolean,
        default:false,
      }
  });
//   console.log(props);
  const state = reactive({
      open:props.defaultOpen
  });
  

  watch(()=>props.defaultOpen,(newOpen,oldOpen)=>{
    console.log(newOpen);
    if(newOpen){
        state.open = newOpen
        props.onClick&&props.onClick(newOpen,close)   

    }

  })
  const click=()=>{
      state.open = !state.open;
      nextTick(()=>{
          props.onClick&&props.onClick(state.open,close)
      })
  
  }
  const close=()=>{
      state.open = false;
  }
  const render=()=>{
      return (
          <div class={`ro-fixedanchor-item ${state.open?'ro-fixedanchor-active':''}`} onClick={click}>
              {state.open?
              props.activeIcon?
              typeof props.activeIcon === 'string'?<Icon type={props.activeIcon} class={'ro-fixedanchor-icon ro-fixedanchor-icon-active'}/>:props.activeIcon
              :typeof props.icon === 'string'?<Icon type={props.icon} class={'ro-fixedanchor-icon ro-fixedanchor-icon-active'}/>:props.icon
              :typeof props.icon === 'string'?<Icon type={props.icon}class={'ro-fixedanchor-icon'}/>:props.icon
              }
              <div class={'ro-fixedanchor-name'}>{props.name}</div>
      </div>
      )
  }
  defineExpose({
      close
  })
  </script>
  <style lang='less'>
  @import './style/index.less';
  </style>
  