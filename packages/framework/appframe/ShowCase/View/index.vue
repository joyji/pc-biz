<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { Fieldset } from '@amix/components';
import IconView from './IconView.png'
import ComponentView from './ComponentView.png'
import ComponentView2 from './ComponentView2.png'

const _this = getCurrentInstance().proxy;
const props = defineProps({

});
const state = reactive({

});
let getColorList = (colorList) =>{
  return <>{colorList.map(i=>{
                return <div  class={'ro-showcase-view-color-item'}>
                  <div class={'ro-showcase-view-color-item-brand'}style={{background:i.color}}></div>
                  <div class={'ro-showcase-view-color-item-name'}>{i.name}</div>
                  <div class={'ro-showcase-view-color-item-title'}>{i.color}</div>
                </div>
              })}</>
}
let brandColorList = [
  {
  name:'常规',
  color:'#0F56D5'
  },
  {
  name:'悬浮',
  color:'#4080FF'
  },
  {
  name:'点击',
  color:'#0E42D2'
  },
  {
  name:'特殊场景',
  color:'#6AA1FF'
  },
  {
  name:'一般禁用',
  color:'#94BFFF'
  },
  {
  name:'文字禁用',
  color:'#BEDAFF'
  },
  {
  name:'浅色/白底悬浮',
  color:'#E8F3FF'
  },
  {
  name:'常规',
  color:'rgba(13,86,213,0.1)'
  },
  {
  name:'悬浮',
  color:'rgba(40,80,255,0.1)'
  },
  {
  name:'点击',
  color:'rgba(14,66,210,0.1)'
  },
  {
  name:'特殊场景',
  color:'rgba(106,161,255,0.1)'
  },
  {
  name:'一般禁用',
  color:'rgba(148,191,255,0.1)'
  },
  {
  name:'文字禁用',
  color:'rgba(190,218,255,0.1)'
  },
  {
  name:'浅色/白底悬浮',
  color:'rgba(232,243,255,0.1)'
  }
]
let successColorList = [
  {
  name:'常规',
  color:'#00B42A'
  },
  {
  name:'悬浮',
  color:'#23C343'
  },
  {
  name:'点击',
  color:'#009A29'
  },
  {
  name:'禁用',
  color:'#7BE188'
  },
  {
  name:'特殊场景',
  color:'#AFF0B5'
  },
  {
  name:'浅色背景',
  color:'#E8FFEA'
  }
]
let warnColorList = [
  {
  name:'常规',
  color:'#FF7D00'
  },
  {
  name:'悬浮',
  color:'#FF9A2E'
  },
  {
  name:'点击',
  color:'#D25F00'
  },
  {
  name:'禁用',
  color:'#FFCF8B'
  },
  {
  name:'特殊场景',
  color:'#FFF7E8'
  },
  {
  name:'浅色背景',
  color:'#FFF7E8'
  }
]
let errorColorList = [
  {
  name:'常规',
  color:'#F53F3F'
  },
  {
  name:'悬浮',
  color:'#F76560'
  },
  {
  name:'点击',
  color:'#CB2634'
  },
  {
  name:'禁用',
  color:'#FBACA3'
  },
  {
  name:'特殊场景',
  color:'#FDCDC5'
  },
  {
  name:'浅色背景',
  color:'#FFECE8'
  }
]
let lineColorList = [
  {
  name:'重/按钮描边',
  color:'#86909C'
  },
  {
  name:'深/悬浮',
  color:'#C9CDD4'
  },
  {
  name:'⼀般',
  color:'#E5E6EB'
  },
  {
  name:'浅',
  color:'#F2F3F5'
  }
]
let fillColorList = [
  {
  name:'强调/图标/特殊场景',
  color:'#4E5969'
  },
  {
  name:'重/特殊场景',
  color:'#C9CDD4'
  },
  {
  name:'深/灰底悬浮',
  color:'#E5E6EB'
  },
  {
  name:'⼀般/常规/⽩底悬浮',
  color:'#F2F3F5'
  },
  {
  name:'浅/禁⽤',
  color:'#F7F8FA'
  },
  {
  name:'⽩⾊',
  color:'#FFFFFF'
  }
]
let textColorList = [
  {
  name:'强调/正⽂标题',
  color:'rgba(0,0,0,0.9)'
  },
  {
  name:'次强调/正⽂标题',
  color:'rgba(0,0,0,0.6)'
  },
  {
  name:'次要信息',
  color:'rgba(0,0,0,0.4)'

  },
  {
  name:'置灰信息',
  color:'rgba(0,0,0,0.16)'
  },
  {
  name:'纯⽩⽂字',
  color:'#FFFFFF'
  }
]

const render=()=>{
    return (<div>
      <Fieldset legend={'颜色体系'}>
        <Fieldset legend={'主体颜色'}>
          <div>
          <div class={'ro-showcase-view'}>
            
            <div class={'ro-showcase-view-title'}>
              主⾊序列 Brand Color
            </div>
            <div  class={'ro-showcase-view-color-list'}>
              {getColorList(brandColorList)}
            </div>
          </div>
          </div>
        </Fieldset>
        <Fieldset legend={'功能色'}>
          <div class={'ro-showcase-view'}>
            <div class={'ro-showcase-view-title'}>
              成功 Success
            </div>
            <div  class={'ro-showcase-view-color-list'}>
              {getColorList(successColorList)}
            </div>
          </div>
          <div class={'ro-showcase-view'}>

            <div class={'ro-showcase-view-title'}>
              提示 Warning
            </div>
            <div  class={'ro-showcase-view-color-list'}>
              {getColorList(warnColorList)}
            </div>
          </div>
          <div class={'ro-showcase-view'}>
            <div class={'ro-showcase-view-title'}>
              错误 Error
            </div>
            <div  class={'ro-showcase-view-color-list'}>
              {getColorList(errorColorList)}
            </div>
          </div>
        </Fieldset>
        <Fieldset legend={'中性色'}>
          <div class={'ro-showcase-view'}>
            <div class={'ro-showcase-view-title'}>
              线条 Line
            </div>
            <div  class={'ro-showcase-view-color-list'}>
              {getColorList(lineColorList)}
            </div>
          </div>
          <div class={'ro-showcase-view'}>
            <div class={'ro-showcase-view-title'}>
              填充 Fill
            </div>
            <div  class={'ro-showcase-view-color-list'}>
              {getColorList(fillColorList)}
            </div>
          </div>
          <div class={'ro-showcase-view'}>
            <div class={'ro-showcase-view-title'}>
              {'文字 Text (黑色)'}
            </div>
            <div  class={'ro-showcase-view-color-list'}>
              {getColorList(textColorList)}
            </div>
          </div>
      
        </Fieldset>
      </Fieldset>
        <Fieldset legend={'图标体系'}>
<img src={IconView} style={{width:'95%'}}/>
      </Fieldset>
      <Fieldset legend={'组件体系'}>
<img src={ComponentView} style={{width:'95%'}}/>
<img src={ComponentView2} style={{width:'95%'}}/>

      </Fieldset>
    </div>)
}
</script>
<style lang='less'>
.ro-showcase-view{
  display: flex;
  padding: 20px;
  &-title{
    color:rgba(0,0,0,0.6);
    width: 20%;

  }
  &-color-list{
    display: grid;
    grid-template-columns: repeat(7,1fr);
    gap: 20px;
  }
  &-color-item{
    width: 130px;
    &-brand{
      width: 100px;
      height: 100px;
    }
    &-name{
      color:rgba(0,0,0,0.9);
      font-size: 12px;
      font-weight: 600;
      padding-bottom: 10px;
      padding-top: 5px;
    }
    &-title{
      color:rgba(0,0,0,0.6);
      font-size: 12px;

    }

  }
}

</style>
