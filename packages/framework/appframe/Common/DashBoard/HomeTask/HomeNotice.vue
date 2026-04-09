<template>
    <component :is='render'></component>
</template>
<script setup lang="jsx">
import { Spin, Tooltip } from 'ant-design-vue';
import PublicNoticeView from '../../../Configuration/PublicNotice/PublicNoticeView.vue';
import dayjs from 'dayjs';
import { reactive } from 'vue';
import MessageDetailInfo from '../Message/MessageDetailInfo'

import { getCurrentInstance } from 'vue';
const _this = getCurrentInstance().proxy

const props = defineProps({
    calcHeight: Function
})

const state = reactive({
    data: [],
    message:[],
    loading: false
})
const dataUnRead = ref(0);
const messageUnRead = ref(0);
onMounted(()=>{
    genData()
})
const genData = () =>{
    state.loading = true
    _this.$rest.post('/dataform/data/list/common-PublicNoticeList/1=1/1=1/0-10',undefined,undefined,'config').then(res=>{
        state.data = res.body.dataList
        state.loading = false
        dataUnRead.value = state.data.filter(item => item.isRead === 'N').length||0
    })
    _this.$rest.post('/dataform/data/list/configuration-MessageList/1=1/1=1/0-10',undefined,undefined,'config').then(res=>{
        state.message = res.body.dataList
        state.loading = false
        messageUnRead.value = state.message.filter(item => item.haveRead === 'N').length||0
    })
}
const openMore = () => {
    _this.$flexTabs.open('公司公告','Configuration/PublicNotice/PublicNoticeViewList')
}
const openInfo =async (record) =>{
   await _this.$rest.post('/dataform/invoke/common-PublicNoticeList/saveData',{
        ...record,
        isRead:'Y'
    }).then(res=>{
        genData()
    })
    _this.noticeModal = _this.$openModal(<PublicNoticeView record={record} close={()=>_this.noticeModal.close()}/>,{
        title:'公告详情',
        width:'480px'
    })
}

const openMessageList = () => {
    _this.$flexTabs.open('消息列表', 'Common/DashBoard/Message');
}

const render = () => {
    return <Spin spinning={state.loading}><Tabs onChange={() => props.calcHeight()}>
        <TabPane key={'publicNotice'} tab={<div>公司公告<span class='homeTask-count' 
        style={{position: 'absolute', top: 0, padding: '0 5px', display: dataUnRead.value ? 'inline-block' : 'none'}}>{dataUnRead.value > 99 ? '99+' : dataUnRead.value}</span></div>}>
            <div>
                <div class={'homeTask-right-notice-container'}>
                    {state.data.map((item) => {
                    return <div key={item.publicNoticeId} class='homeTask-right-notice-info'onClick={()=>openInfo(item)}>
                        <div class='homeTask-right-notice-info-dot'></div>
                       <div class='homeTask-right-notice-info-content'>{item.topping==='Y'&&<Icon type={'gy-top'} style={{marginRight:'5px'}}/>}{item.importance==='Y'&&<Icon type={'gy-important'} style={{marginRight:'5px'}}/>}{item.noticeTitle}</div>
                        <div class='homeTask-right-notice-info-time'>{item.publishTime&&dayjs(item.publishTime).format('YYYY-MM-DD')}</div>
                    </div>
                })}</div>
                <div class='homeTask-right-notice-footer'>
                    <div class='homeTask-right-notice-footer-content'>
                        <span style={{ cursor: 'pointer' }} onClick={openMore}>更多公告</span>&nbsp;<Icon type="gy-enter" onClick={openMore}/>
                    </div>
                </div>
            </div>
        </TabPane>
        <TabPane key={'myMessage'} tab={<div>我的消息<span class='homeTask-count' 
        style={{position: 'absolute', top: 0, padding: '0 5px', display: messageUnRead.value ? 'inline-block' : 'none'}}>{messageUnRead.value > 99 ? '99+' : messageUnRead.value}</span></div>}>
            <div >
                <div class={'homeTask-right-notice-container'}>
                {state.message.map((item) => {
                    return <div key={item.id + 1} class='homeTask-right-notice-info'>
                        <div class='homeTask-right-notice-info-dot'></div>
                        <div class='homeTask-right-notice-info-content' style={{width:'calc(100%)'}} onClick={() => {
                            if (item.haveRead !== 'Y') {
                                _this.$rest.post(`/common/message/readMessage/${item.id}`, {}).then(res=>{
                                    genData()
                                })
                            }
                            _this.$openModal(<MessageDetailInfo />,{
                                defaultButton: true,
                                id: item.id,
                                width:'480px',
                                onOk: (modal, component, btn) => {
                                    modal.close();
                                }
                            });
                        }}>{item.title}</div>
                       {/* <div class='homeTask-right-notice-info-time' style={{width:'180px'}}>{item.sendTime}</div> */}
                    </div>
                })}</div>
                <div class='homeTask-right-notice-footer'>
                    <div class='homeTask-right-notice-footer-content' onClick={openMessageList}>
                        <span style={{ cursor: 'pointer' }}>更多消息</span>&nbsp;<Icon type="gy-enter"/>
                    </div>
                </div>
            </div>
        </TabPane>
    </Tabs></Spin>
}

const refresh = () => {
  genData()
}

defineExpose({
  refresh
})
</script>
<style scoped lang="less">
@import "./style/index.less";
</style>
