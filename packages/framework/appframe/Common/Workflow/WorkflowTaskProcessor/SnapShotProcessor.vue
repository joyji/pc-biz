<!--
 * @Author: rhuang
 * @Date: 2022-04-07 15:35:52
 * @LastEditTime: 2023-12-08 10:28:47
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: defaultProcessor
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { Tabs} from 'ant-design-vue'
import { useAppStore } from '@/stores/app'
const store = useAppStore()
const TabPane = Tabs.TabPane;
let _this = getCurrentInstance().proxy;
let workflowProcRef = ref()
let processorThis = {}
const props = defineProps({
taskId:String,
})
const attrs = useAttrs()
const state = reactive({
  spinning:true,
  snapShot:{}
})

onMounted(() => {
  _getTaskResource()

})

const closeAllTab = () => {
    _this.$flexTabs.closeAllTabs();
}

//关闭当前tab页
const closeCurrentTab = () => {
    const hash = window.location.hash;
    const tabs = store.tabs;
    if(tabs.length === 1){
        closeAllTab();
    }else{
        let paramStr = '';
        let param = {};
        try {
            paramStr = decodeURIComponent(atob(hash.split('?')[1]));
            param = (paramStr && JSON.parse(paramStr)) || {};
        } catch (e) {
            console.log(e)
        }
        const id = param.__id;
        _this.$flexTabs.closeTab(id);
    }
}
const setTextAreaContent=()=>{
  const textareas = workflowProcRef.value?.querySelectorAll('textarea');
  textareas && textareas.forEach(textarea => {
    let str=textarea.attributes["value"]?.nodeValue;
    let result=textarea.outerHTML.replace("></textarea>",'>'+str+'</textarea>');
    textarea.outerHTML=result;
  });
}
const _getTaskResource = () => {
  _this.$rest.get(`/workflow/snapshot/${props.taskId}`,undefined,undefined,'workflow').then(r=>{
    if(r.code==='00000000'){
      state.spinning = false
      state.snapShot = r.data
      nextTick(()=>{
        r.data.snapShot.map(i=>{
          if(i.innerHTML){
            document.getElementById(`ro-workflow-tabs-pane-${i.id}-${r.data.procId}`).innerHTML = i.innerHTML
            setTextAreaContent();
          }else{
            document.getElementById(`ro-workflow-tabs-pane-${i.id}-${r.data.procId}`).innerHTML = '<div class="pnlEmptySnapShot">未生成快照信息</div>'
          }
        })
      })
    }   
    else {
      _this.$Modal.confirm({
      title: '提示',
      content: r.message || r.msg || '获取历史快照数据失败，请联系管理员',
      onOk: () => {
        closeCurrentTab();
      }
      }); 
    }
  }).catch(err=>{
    _this.$Modal.confirm({
      title: '提示',
      content:  err.message || err.msg ||'获取流程快照数据发生错误,请联系管理员',
      onOk: () => {
        closeCurrentTab();
      }
    });
  })
}




const tabsChange = (activeKey)=>{
  state.activeKey = activeKey;
  _this.$renderAnchor('workflow', undefined, undefined, undefined, 'left', undefined, undefined,`ro-workflow-tabs-pane-${activeKey}-${state.snapShot.procId}`)
}

const render = () => {
  let _prefix = 'ro'

  return ( 
    <div
            class={`${_prefix}-workflow-proc ${_prefix}-workflow-proc-snapshot`}
            
            ref={workflowProcRef}
        >
          <div class={`${_prefix}-workflow-proc-blocks`}
              >
            <div class={`${_prefix}-workflow-proc-blocks-desc`}>
              <div class={`${_prefix}-workflow-proc-blocks-desc-header`}>
                          <div class={`${_prefix}-workflow-proc-blocks-desc-header-title`}>
                            {state.snapShot.summary}
                            <div class={`${_prefix}-workflow-proc-blocks-desc-header-title-value`}>
                              <span class={`${_prefix}-workflow-proc-blocks-desc-header-title-value-label`}>{langData.base.appframe.common.examineApprovalNo}<span>{state.snapShot.procId}</span></span>
                              {/* <span class={`${_prefix}-workflow-proc-blocks-desc-header-value-label`}>{langData.base.appframe.common.processInitiator}<span>{state.desc.workflowProc && state.desc.workflowProc.sponsorName}
                                            ({state.desc.workflowProc && state.desc.workflowProc.sponsor})</span></span>
                                        <span class={`${_prefix}-workflow-proc-blocks-desc-header-value-label`}>{langData.base.appframe.common.initTime}<span>{state.desc.workflowProc && state.desc.workflowProc.startTime}</span></span> */}
                            </div>
                          </div>
                        </div>


            </div>

          </div>

          <div
              class={`${_prefix}-workflow-proc-collapse${processorThis.suffixScroll || ''}`}
              style={{ margin:'0 12px' }}
          >

            <Tabs activeKey={state.activeKey} onChange={tabsChange} tabBarStyle={{position:'absolute',width:'100%',background:'#FFFFFF',zIndex:1}} style={{height:'100%'}} animated={false}>
              {
                state.snapShot?.snapShot?.sort((a, b) => a.sortCode - b.sortCode).map(fieldSet => {

                  return (
                      <TabPane key={fieldSet.id} tab={fieldSet.name} forceRender={true} class={'ro-workflow-tabs-pane'}>
                        <div id={`ro-workflow-tabs-pane-${fieldSet.id}-${state.snapShot.procId}`}>

                        </div>
                      </TabPane>
                  )
                })
              }
            </Tabs>
            {/* </AnchorCollapse> */}
          </div>
        </div>
  )
}

</script>
<style lang="less">
@import url('./style/default.less');
//@import url('./style/info.less');
//@import url('./style/index.less');
@import url('../TaskProcess/Common/CommentList/approvalprocess/style/index.less');
.ant-tabs-content{
  height: 100%;
}
.ant-row{
  display: flex;
}
.ant-table-header{
  table{
    visibility: visible !important;
    width: 100% !important;
  } 
}
.ro-workflow-proc-snapshot{
  button{
    display: none !important;
  }
  .pnlEmptySnapShot{
    text-align: center;
    font-size: 16px;
    color: rgba(0, 0, 0, 0.6);
    padding-top: 60px;
  }
//内部tabs展示逻辑：去掉tabs头、展示所有tabs的内容
  .snapTabs{

    .ant-tabs-nav-list{
        display: none !important;
      }
      .ant-tabs-nav{
        display: none !important;
      }

    .ant-tabs-content{
      display: flex;
      flex-direction: column;
   
      .ant-tabs-tabpane{
        display: block !important;
      }
    }
  }
}
</style>
