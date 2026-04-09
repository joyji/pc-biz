<template>
    <component :is='render'></component>
</template>
<script setup lang="jsx">
import { Badge, TabPane, Tabs, Tooltip } from 'ant-design-vue';
import PendingList from './PendingList.vue';
import EleasingList from './EleasingList.vue';
import HomeNotice from './HomeNotice.vue';
import WorkflowTrackingList from './WorkflowTrackingList.vue';
import { getButtonPermissions } from '@amix/components/utils/permissions';

import Entrance1 from './img/entrance1.png';
import Entrance2 from './img/entrance2.png';
import Entrance3 from './img/entrance3.png';
import Entrance4 from './img/entrance4.png';
import Nav1 from './img/nav1.png'; //客户管理
import Nav2 from './img/nav2.png'; //授信管理
import Nav3 from './img/nav3.png'; //合同管理
import Nav4 from './img/nav4.png'; //支付管理
import Nav5 from './img/nav5.png'; //品牌设备库
import Nav6 from './img/nav6.png'; //商务运作
import Nav7 from './img/nav7.png'; //业务配置
import Nav8 from './img/nav8.png'; //征信管理
import Nav9 from './img/nav9.png'; //报表中心
import Nav10 from './img/nav10.png'; //财务管理
import Nav11 from './img/nav11.png'; //供应商管理
import Nav12 from './img/nav12.png'; //金融产品
import Nav13 from './img/nav13.png'; //收付款管理
import Nav14 from './img/nav14.png'; //首页管理
import Nav15 from './img/nav15.png'; //我的工作
import Nav16 from './img/nav16.png'; //系统设置
import Nav17 from './img/nav17.png'; //资产管理
import Nav18 from './img/nav18.png'; //租后变更
import Nav19 from './img/nav19.png'; //组织架构
import Nav20 from './img/通知书.svg';//通知书管理
import Nav21 from './img/差异化定价管理.svg';//差异化定价管理
import Nav22 from './img/品牌管理.svg';//品牌管理
import Nav23 from './img/客户授信管理.svg';//客户授信管理
import Nav24 from './img/设备管理.svg';//设备管理
import Nav25 from './img/项目授信管理.svg';//项目授信管理
import Nav26 from './img/风险模型结果报表.svg';//风险模型结果报表
import Nav from './img/nav.svg'
import { AutoTooltip } from '@amix/components';
import { cache, listener } from '@amix/tools';
import { getCurrentInstance, nextTick, ref } from 'vue';
import HomeTaskDone from './HomeTaskDone.vue';
import NotifyTaskList from './NotifyTaskList.vue';
import DraftTaskList from './DraftTaskList';
import { useAppStore } from '@/stores/app'
import SendedTaskList from './SendedTaskList'
import { useRoute } from 'vue-router';
const route = useRoute();

const { debounce } = listener
const homeLeftRef = ref(null)
const homeRightRef = ref(null)
const homeContainer = ref(null)
const PendingListRef = ref(null)
const NotifyTaskListRef = ref(null)
const HomeTaskDoneRef = ref(null)
const DraftTaskListRef = ref(null)
const SendedTaskListRef = ref(null)
const EleasingListRef = ref(null)
const WorkflowTrackingListRef = ref(null)
const HomeNoticeRef = ref(null)
const originNav = ref([])
const noticeRef = ref(null)
const noticeContainer = ref(null)
const _this = getCurrentInstance().proxy
const attrs = useAttrs()
const store = useAppStore()
const props = defineProps({
    param: Object,
    refresh: {
      type: Boolean,
      default: true
    }
})

const state = reactive({
    height: 0,
    searchRefHeader: 54,
    total:undefined,
    hasInitNav:false,
    nav:[],
    hasInitEntrace:false,
    entranceArr:[],
    activeKey:'pending',
    notifyTotal:undefined,
    eleasingUrl:undefined,
    companyName:'',
    orgName:'',
    defaultSplit:[80,20],
    horizontal:true,
    loading:true
})

watch(() => props.refresh, (newRefresh, oldRefresh) => {
  if (newRefresh === true) {
    if (state.activeKey === 'pending') {
      PendingListRef.value?.refresh()
    } else if (state.activeKey === 'circulation') {
      NotifyTaskListRef.value?.refresh()
    } else if (state.activeKey === 'done') {
      HomeTaskDoneRef.value?.refresh()
    } else if (state.activeKey === 'draft') {
      DraftTaskListRef.value?.refresh()
    } else if (state.activeKey === 'lssued') {
      SendedTaskListRef.value?.refresh()
    } else if (state.activeKey === 'Eleasing') {
      EleasingListRef.value?.refresh()
    } else if (state.activeKey === 'WorkflowTracking') {
        WorkflowTrackingListRef?.value.refresh()
    }
    HomeNoticeRef.value?.refresh()
  }
})

//点击首页的时候，仅刷新当前的首页列表（修复内存暴涨）
watch(() =>route.path, (newPath,oldPath) => {
  if (newPath == '/Common/DashBoard/HomeTask') {
    // setTimeout(() => {
    //     calcHeight();
    // }, 200)
    if (state.activeKey === 'pending') {
        PendingListRef.value?.refresh()
    } else if (state.activeKey === 'circulation') {
        NotifyTaskListRef.value?.refresh()
    } else if (state.activeKey === 'done') {
      HomeTaskDoneRef.value?.refresh()
    } else if (state.activeKey === 'draft') {
      DraftTaskListRef.value?.refresh()
    } else if (state.activeKey === 'lssued') {
      SendedTaskListRef.value?.refresh()
    } else if (state.activeKey === 'Eleasing') {
      EleasingListRef.value?.refresh()
    } else if (state.activeKey === 'WorkflowTracking') {
        WorkflowTrackingListRef.value?.refresh()
    }
    HomeNoticeRef.value?.refresh()
  }
})

_this.user = cache.getUser()

const tabsChange = (key) => {
    state.activeKey = key;

    if (state.activeKey === 'pending') {
      PendingListRef.value.refresh()
    } else if (state.activeKey === 'circulation') {
      NotifyTaskListRef.value.refresh()
    } else if (state.activeKey === 'done') {
      HomeTaskDoneRef.value.refresh()
    } else if (state.activeKey === 'draft') {
      DraftTaskListRef.value.refresh()
    } else if (state.activeKey === 'lssued') {
      SendedTaskListRef.value.refresh()
    } else if (state.activeKey === 'Eleasing') {
      EleasingListRef.value.refresh()
    } else if (state.activeKey === 'WorkflowTracking') {
        WorkflowTrackingListRef.value.refresh()
    }
}

onBeforeMount(() => {
    //获取我的导航
    getMenus();
    //获取快捷入口
    getQuickEntrance();
    getEleasingUrl()
    getCompanyName()
})

watch(() => state.hasInitEntrace, () => {
    calcHeight()
})


onMounted(() => {
 

   getUserBehaviors()

})
const getUserBehaviors = ()=>{
      _this.$rest.get(`/user/behaviors/my/behaviors/config/horizontal`,undefined,undefined,'config').then(res=>{
        if(!res.value){
        state.horizontal = false
        }else {
        state.horizontal= res.value==='Y'
        }
        
        state.loading = false
           if (!homeContainer.value) {
        homeContainer.value = document.getElementById('Home')
        }
        calcHeight();
        window.addEventListener("resize", resize);
      })
}
const getEleasingUrl = ()=>{
    _this.$rest.post('/param/getParamDTO',{
        paramCode:'EleasingConfig'
    },undefined,'config').then(res=>{
        if(res.code==='00000000'){
            state.eleasingUrl = res?.data?.itemMap?.Address?.value
        }
    })
}
const getCompanyName = ()=>{
    _this.$rest.get(`/org/getCompanyByOrgId/${_this.$cache.getUser()?.orgId}`,{},null,'config').then(res=>{
        let fullOrg = _this.$cache.getUser()?.org?.fullName?.split('/')?.filter(item => !!item) || [];
        let org;
            if (fullOrg.length > 2) {
                org = fullOrg.slice(2).join('/')
            } else {
                org = _this.$cache.getUser()?.org?.fullName?.substring(1) 
            }
            state.orgName = org
        if(res.code==='00000000'){
            
            state.companyName = res.data.name
            
        }
    })
}
const calcHeight = (flag, extra) => {
    // if (flag) {
    //     state.searchRefHeader = extra;
    // }
    // let height = window.innerHeight;
    // state.height = height - 100 - state.searchRefHeader;
   nextTick(() => {
    try{
        if(document.getElementById('Home').offsetWidth<1400){
         state.defaultSplit = [75,25]
        }else{
            state.defaultSplit = [80,20]
        }
     }catch(e){
 
     }
     if(state.horizontal&&homeContainer.value){
        state.height =  homeContainer.value.clientHeight - 60;
     }else{
        if (homeRightRef.value) {
        const scrollHeight =  homeContainer.value.scrollHeight;
        const clientHeight =  homeContainer.value.clientHeight;
        noticeRef.value = document.querySelectorAll('.homeTask-right-notice-container')
        const noticeHeight = noticeContainer.value?.offsetHeight || 225;
        // 检查是否出现了垂直滚动条
        const hasVerticalScrollbar = scrollHeight > clientHeight;
        const nav = homeRightRef.value.children[0].children[0];
        Array.from(noticeRef.value).forEach(notice => {
            notice.style.height = noticeHeight - 80 + 'px';
        })
        nav.style.height = 'calc(52% - 36px)';
        const children = homeRightRef.value.children[0].children;
        let height = 0;
        Array.from(children).forEach(item => {
            height += item.offsetHeight + 12;
        })
        state.height = height - 60;
        
        // homeLeftRef.value.style.height = height - 70 + 'px';
    }
   }
     })
    
}

const resize = debounce(calcHeight, 200)

onUnmounted(() => {
    window.removeEventListener("resize", resize);
})

const chooseImg = (iconName) => {
    let url ;
    switch (iconName) {
        case '客户管理': url = Nav1; break;
        case '授信管理': url = Nav2; break;
        case '合同管理': url = Nav3; break;
        case '支付管理': url = Nav4; break;
        case '品牌设备库': url = Nav5; break;
        case '商务运作': url = Nav6; break;
        case '业务配置': url = Nav7; break;
        case '征信管理': url = Nav8; break;
        case '报表中心': url = Nav9; break;
        case '财务管理': url = Nav10; break;
        case '供应商管理': url = Nav11; break;
        case '金融产品': url = Nav12; break;
        case '收付款管理': url = Nav13; break;
        case '首页管理': url = Nav14; break;
        case '我的工作': url = Nav15; break;
        case '系统设置': url = Nav16; break;
        case '资产管理': url = Nav17; break;
        case '租后变更': url = Nav18; break;
        case '组织架构': url = Nav19; break;
        case '通知书管理': url = Nav20; break;
        case '差异化定价管理': url = Nav21; break;
        case '品牌管理': url = Nav22; break;
        case '客户授信管理': url = Nav23; break;
        case '设备管理': url = Nav24; break;
        case '项目授信管理': url = Nav25; break;
        case '风险模型结果报表': url = Nav26; break;
        default: url=Nav
    }
    return url
}
const goTab = (name,url) => {
    _this.$flexTabs.open(name, url)
}

const openNewWindow=(name,url)=>{
    if(url && (url.toLowerCase().indexOf('http://')>-1 || url.toLowerCase().indexOf('https://')>-1 )){
        window.open(url,'_blank','noopener noreferrer')
    }else{
        _this.$flexTabs.open(name, url)
    }
}


//我的导航
const menu = JSON.parse(cache.getItem('menu'))

const openNav = () => {
    _this.$flexTabs.open("编辑我的导航", "Common/DashBoard/MyNavigation")
}


const downloadCalculation = () => {
  const getFileReqDTO ={};
  getFileReqDTO.objectType = 'BIZ_FILE';
  getFileReqDTO.objectId = '0001';
  _this.$rest.post('/file/manager/getFileDTOByObject',getFileReqDTO,{},'config').then(res=>{
    if (res.data===null) {
      _this.$Message.error("请先上传租金测算表")
    }else {
      _this.$rest.download(`/common/FileOperateController/downloadFileByFileId/${res.data.fileId}`, 'get', undefined, undefined, undefined, 'config')
    }
  })
}
const setTotal = (total) =>{
    state.total = total
}
//TODO:菜单整理之后
const getMenus=()=>{
    if(state.hasInitNav) return;
   _this.$rest.get('/navigation/getUserNavigation/true', {},{},'config')
    .then(res => {
        if (res) {
            let existMenu = store.allMenuList.map(i=>i.id)
            let data = res.data.filter(i=>existMenu.includes(i))
            if(Array.isArray(data)&&data.length<8){
                let menuList = store.allMenuList.filter(i=>i.url&&!data.includes(i.id)&&i.id!=='Home')
                data = data.concat(menuList.slice(0,8-data.length).map(i=>i.id))
            }
        // 调用函数并传入菜单数据和 ID 数组
        let matchedMenus = findMenuByIds(menu,data);
        state.nav=matchedMenus;
        // console.log(state.nav,menu);
        originNav.value = matchedMenus;
        state.hasInitNav=true;
        } else {
            _this.$Message.error(langData.base.appframe.common.saveFailed)
        }
    })
    .catch(error => {
        // 处理异常
    }) 
}
// 递归函数，遍历菜单并根据 ID 匹配（确保顺序正确）
const findMenuByIds=(menuData,ids,currentPath='',currentCode)=>{
    // 结果数组
    const result = [];

    //保存菜单信息、菜单顺序、路径
    const menuIndex={};

    function collectMenuIndex(menuData,currentPath){
        // 遍历菜单数据
        menuData.forEach((item, index) => {
           const fullPath=currentPath ? `${currentPath}/${item.name}`:item.name;
           const fullPathCode=currentCode ? `${currentCode}/${item.id}`:item.id;
            const iconName=currentPath.split('/')[1];
            menuIndex[item.id]={...item,key: item.id,menuPath:fullPath,iconName:iconName};

            // 如果有子菜单，递归查找子菜单
            if (item.children) {
                collectMenuIndex(item.children,fullPath,fullPathCode)
            }
        });
    }

    collectMenuIndex(menuData,currentPath);

    ids.forEach((id,idx)=>{
        if(menuIndex[id]){
            result.push({...menuIndex[id],index: idx + 1,});
        }
    })

  return result;
}

//获取快捷入口
const getQuickEntrance=()=>{
_this.$rest.get('/navigation/getQuickEntrance', {}, {},'config')
        .then(res => {
          if (res) {
              state.entranceArr=res.data;
              state.hasInitEntrace=true;
          } else {
              _this.$Message.error(langData.base.appframe.common.saveFailed)
          }
        })
        .catch(error => {
            // 处理异常
        })
}
const setNotifyTotal = (total) =>{
    state.notifyTotal = total
}

const setEleasingTotal = (total) =>{
    state.eleasingTotal = total;
}
const click = (type) =>{
    _this.$rest.post('/user/behaviors/my/saveBehavior', { value:type==='right'?'Y':'N', objectId: 'horizontal', objectType: 'config' },{},'config');

}

// 根据权限渲染流程跟踪tab页
const renderWorkflowTracking = () => {
    if(!getButtonPermissions([], 'D50')){
      return null;
    }
    return (
                <TabPane permissionCode={"A116"} key={"WorkflowTracking"}tab={<div style={{height: '32px', lineHeight: '32px'}}>流程跟踪</div>}>
                  <WorkflowTrackingList ref={WorkflowTrackingListRef} {...props} {...attrs} height={state.height} />
                </TabPane>);
}

const render = () => {
    const navArr = [{
        code: 'id1',
        name: '客户管理',
        type: 'Nav1'
    }, {
        code: 'id2',
        name: '授信管理',
        type: 'Nav2'
    }, {
        code: 'id3',
        name: '合同管理',
        type: 'Nav3'
    }, {
        code: 'id4',
        name: '支付管理',
        type: 'Nav4'
    }, {
        code: 'id5',
        name: '品牌设备库',
        type: 'Nav5'
    }, {
        code: 'id6',
        name: '商务管理',
        type: 'Nav6'
    }, {
        code: 'id7',
        name: '业务配置',
        type: 'Nav7'
    }, {
        code: 'id8',
        name: '商务管理',
        type: 'Nav8'
    }]
    const entranceArr = ['OA系统', '经营分析', '制度平台', '学习平台']
    if(state.loading){
        return null
    }
    //destroyInactiveTabPane={true} 销毁未使用的tab，在tab非活跃时，该属性会使组件自动销毁，活跃时重新挂载
    return <div id='homeTask'>
        <HorizontalSplit defaultSplitWidth={state.defaultSplit} horizontal={state.horizontal} click={click}>
        <div class='homeTask-left' ref={homeLeftRef}>
            <Tabs onChange={tabsChange} destroyInactiveTabPane={true}tabBarGutter={0} style={{ height: '100%' }} activeKey={state.activeKey}>
                <TabPane key={"pending"} tab={<div style={{height: '32px', lineHeight: '32px'}}>待办事宜{state.total?<div class="homeTask-count" style={{position:'absolute',top:'5px',padding:'0px 5px'}}>{state.total>99?'99+':state.total}</div>:""}</div>}forceRender>
                    <PendingList ref={PendingListRef} {...props} {...attrs} height={state.height} calcHeight={calcHeight} setTotal={setTotal}/>
                </TabPane>
                <TabPane key={"circulation"} tab={<div style={{height: '32px', lineHeight: '32px'}}>传阅事宜{state.notifyTotal?<div class="homeTask-count" style={{position:'absolute',top:'5px',padding:'0px 5px'}}>{state.notifyTotal>99?'99+':state.notifyTotal}</div>:''}</div>} forceRender>
                  <NotifyTaskList ref={NotifyTaskListRef} {...props} {...attrs} height={state.height} calcHeight={calcHeight} setNotifyTotal={setNotifyTotal}/>
                </TabPane>
                <TabPane key={"done"} tab={<div style={{height: '32px', lineHeight: '32px'}}>已办事宜</div>}forceRender>
                    <HomeTaskDone ref={HomeTaskDoneRef} {...props} {...attrs} height={state.height} calcHeight={calcHeight} />
                </TabPane>
                <TabPane key={"draft"} tab={<div style={{height: '32px', lineHeight: '32px'}}>我的草稿</div>}forceRender>
                  <DraftTaskList ref={DraftTaskListRef} {...props} {...attrs} height={state.height} calcHeight={calcHeight} />
                </TabPane>
                <TabPane key={"lssued"} tab={<div style={{height: '32px', lineHeight: '32px'}}>已发事宜</div>}forceRender>
                  <SendedTaskList ref={SendedTaskListRef} {...props} {...attrs} height={state.height} calcHeight={calcHeight} />
                </TabPane>
                <TabPane key={"Eleasing"}tab={<div style={{height: '32px', lineHeight: '32px'}}>ELeasing待办{state.eleasingTotal?<div class="homeTask-count" style={{position:'absolute',top:'5px',padding:'0px 5px'}}>{state.eleasingTotal>99?'99+':state.eleasingTotal}</div>:''}</div>}>
                  <EleasingList ref={EleasingListRef} {...props} {...attrs} height={state.height} calcHeight={calcHeight}  setEleasingTotal={setEleasingTotal}/>
                </TabPane>
                {renderWorkflowTracking()}
            </Tabs>
        </div>
        <div class='homeTask-right' ref={homeRightRef}>
            <div class='homeTask-right-over'>
                <div class='homeTask-right-nav'>
                    <div class='homeTask-right-nav-header'>
                        <div style={{ height: '20px' }}></div>
                        <div class='homeTask-right-nav-header-title'>您好&nbsp;{_this.user.name}&nbsp;欢迎回来！
                        </div>
                        <div class='homeTask-right-nav-header-subTitle'>
                           {state.companyName}
                        </div>
                        <div class='homeTask-right-nav-header-area'>
                            {state.orgName}
                        </div>
                    </div>
                    { state.hasInitNav &&
                    <>
                    <div class='homeTask-right-nav-nav'>
                        <div class='homeTask-right-nav-nav-title'>我的导航</div>
                        <div style={{ paddingRight: '20px' }}><Icon type="gy-setting" onClick={openNav} /></div>
                    </div>
                    <div class='homeTask-right-nav-content'>
                        {state.nav.map((item, index) => (
                            <Tooltip title={item.name}><div onClick={()=>goTab(item.name,item.url)} key={item.code} style={{ width: 'calc(25% - 1px)',minHeight: '92px',textAlign: 'center', cursor: 'pointer' }}>
                                <img src={chooseImg(item.iconName)} alt={item.name} style={{ width: '50%' }} />
                                <div className='homeTask-right-nav-content-text'>
                                    {item.name}
                                    </div>
                            </div></Tooltip>
                        ))}
                    </div>
                    </>
                    }
                </div>
               <div class='homeTask-right-calculation' onClick={downloadCalculation}>
                    <div style={{ width: '120px', lineHeight: '58px', paddingLeft: '20px' }} >
                        测算表下载
                    </div>
                    <div style={{ width: '50px',marginRight:'14px', display: 'flex', alignItems: 'center'}}>
                        <div class='homeTask-right-calculation-bg'></div>
                    </div>
                </div>
                
                <div class='homeTask-right-notice' ref={noticeContainer}>
                    <HomeNotice ref={HomeNoticeRef} calcHeight={calcHeight}/>
                </div>
              { state.hasInitEntrace && <div class='homeTask-right-quickEntrance'>
                    <div className='homeTask-right-quickEntrance-title'>快捷入口</div>
                    <div className='homeTask-right-quickEntrance-content'>
                        {state.entranceArr.map((item, index) => {
                            let EntranceItem = '';
                            if (index == 0) EntranceItem = Entrance1;
                            if (index == 1) EntranceItem = Entrance2;
                            if (index == 2) EntranceItem = Entrance3;
                            if (index == 3) EntranceItem = Entrance4;
                            return <div onClick={()=>openNewWindow(item.value1,item.value2)} key={item} style={{ width: 'calc(25% -  4px)', textAlign: 'center', cursor: 'pointer' }}>
                                <img src={EntranceItem} width={"80%"} />
                                <div className='homeTask-right-quickEntrance-content-text'>{item.value1}</div>
                            </div>
                        })}
                    </div>
                </div>
            }
            </div>
        </div>
        </HorizontalSplit>
    </div>
}
</script>
<style lang="less">
@import "./style/index.less";
</style>