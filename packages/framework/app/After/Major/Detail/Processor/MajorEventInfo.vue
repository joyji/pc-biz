<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { Fieldset, Form, Input, DataTable, Message, Modal } from "@amix/components";
import env from "@/../app/Prod/env";
import ExistProjectList from './ExistProjectList';
import MajorEventDetail from './MajorEventDetail';
import FollowEventDetail from './FollowEventDetail';
import { openCustDetailPage } from '@/hooks/useAfterApiHook';
import RiskTrackingDetail from "../../../RiskMonitoring/RiskMonitoringManagement/Tracking/RiskTrackingDetail.vue";
import {is} from "bpmn-js/lib/util/ModelUtil";

const _this = getCurrentInstance().proxy;

const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean,
  ObjectId: String,
  flag: Boolean,
  isHistTaskPage:Boolean
});

const pageparam = JSON.parse(props.param.workflowTask.workflowProc.pageParam);

const state = reactive({
  params: {
    custId: null, taskId: null, taskNo: null, majorTaskId: null, showFollowInfo: null,
    showOpinionInfo: null, taskDefKey: null
  },
  tipsShow: false,
  tipsIndex: '1',
  isR0514: false
});

const roles = _this.$cache.getUser().roles;
if (roles) {
  roles.forEach(function (item, index, array) {
    if (item.code === 'R0514') state.isR0514 = true
  })
}

state.params.custId = props.param.custId;
state.params.taskId = props.param.record.taskId;
state.params.taskNo = props.param.taskNo;
state.params.majorTaskId = props.param.majorTaskId;
state.params.readOnly = props.param.readOnly;
state.params.showFollowInfo = state.isR0514
    // && props.param.workflowTask.taskDefKey === 'MajorEventApproveFlow_001';
state.params.showOpinionInfo = true;
state.params.taskDefKey = props.param.workflowTask.taskDefKey;
state.params.eventDetail = pageparam.followStatus === 'follow' || props.param.readOnly;

const getComment = () => {
  return state.comment;
};

const viewCustDetail = (custId) => {
  openCustDetailPage(_this, custId);
}

const baseInfoFormReady = async (basevoinfo) => {
  _this.basevoinfo = basevoinfo
  // _this.basevoinfo.setItemTemplate("custName",(text,record) => {
  //   const custId = _this.basevoinfo.getValue('custId');
  //   return <a onClick={()=>viewCustDetail(custId)}>{text}</a>
  // })
}
const baseInfoDataReady = (basevoInfo) => {
  _this.basevoInfo = basevoInfo
}

const viewMajorOpinionDetail = () => {
  const record = _this.opinionvoList.getSelectedRow();
  _this.$openModal(<RiskTrackingDetail param={record} />, {
    record,
    defaultButton: false,
    title: '风险详情',
    width: '70%',
  });}

const downloadMajorOpinionInfo = () => {
  const record = _this.opinionvoList.getSelectedRow();
  const paramData = { 'opinionMoniId': record.opinionMoniId, 'dataSource': record.dataSource }
  _this.$rest.download('/riskTracking/bacthDownloadRisk', 'post', {params: JSON.stringify(paramData)}, undefined, 'default', 'after');}

const opinionListFormReady = async (opinionvoList) => {
  _this.opinionvoList = opinionvoList
  opinionvoList.addButton([
    {
      selectBind: true,
      name: "查看详情",
      onClick: viewMajorOpinionDetail,
    }, {
      selectBind: true,
      name: "下载",
      onClick: downloadMajorOpinionInfo,
    },
  ]);
}
const opinionListDataReady = (opinionvoList) => {
  _this.opinionvoList = opinionvoList
  const dataCount = _this.opinionvoList.getData().length;
  if (dataCount === 0) {
    state.params.showOpinionInfo = false;
  }
}

const exportMajorFollowEventInfo = () => {
  _this.followvoList.exportExcel(true, '跟踪事项信息.xlsx');
}

const downloadMajorFollowEventInfo = (custId) => {
  _this.followvoList.exportExcel(true, '跟踪事项信息.xlsx');
}

const followFormReady = (followvoList) => {
  _this.followvoList = followvoList;
  let addPermit = false;
  if (props.readOnly) addPermit = true;
  if (!props.isHistTaskPage) {
    switch (state.params.taskDefKey) {
      case "MajorEventApproveFlow_002":
        addPermit = false
        break;
      case "MajorEventApproveFlow_001": addPermit = false
        break;
      case "MajorEventApproveFlow_004": addPermit = false
        break;
      default: break
    }
  }

  followvoList.addButton([
      {
        selectBind: true,
        name: "导出",
        onClick: exportMajorFollowEventInfo,
      },
      {
        selectBind: true,
        name: "查看详情",
        onClick: viewDetail,
      },
      {
        selectBind: true,
        name: "维护",
        onClick: editMajorFollowEventInfo,
        type: 'primary',
        disabled: addPermit
      }
    ]);

}

const isHistory = (row) =>{
  _this.voList.invoke('getTaskId', { ...record }).then((res) => {
    if (res) {
      record.taskId = res.taskId;
      record.assignee = res.assignee;
      callback && callback(record);
    }
  })

}

const viewDetail = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length !== 1) {
    Message.warn("请选择一条数据");
    return;
  }
  if (selected[0].isLatest ==='Y'){
    Message.error("仅可查看历史跟进详情！");
    return;
  }
  const record = selected[0]
  getTaskId(record,()=>{
    const url='Common/Workflow/TaskProcess/HistTaskPage'
    _this.$flexTabs.open("重大事项审批流程", url, { record ,indexRefresh:_this.voList.refresh,preId: props.param.__id,readOnly:true })
  })
}

const getTaskId = (record, callback) => {
  _this.voList.invoke('getTaskId', { ...record }).then((res) => {
    if (res) {
      record.taskId = res.taskId;
      record.assignee = res.assignee;
      callback && callback(record);
    }
  })
}
const followDataReady = (voList) => {
  _this.voList = voList;
  const d = _this.voList.getData();
  const i = [];
  d.forEach(item => {
    if (item.followTime && item.followUpTimePlan) {
      const followTimeV = item.followTime;
      const followUpTimePlanV = item.followUpTimePlan;
      // 本次跟进时间的最后一天
      const lastDayOffollowTime = dayjs(followTimeV).endOf('month');
      // 获取本次跟进时间下个月的最后一天
      const lastDayOfNextMonth = lastDayOffollowTime.add(1, 'month').endOf('month');
      const d1 = lastDayOfNextMonth.valueOf();
      const d2 = dayjs(followUpTimePlanV).valueOf();
      if (d1 < d2) {
        const m1 = item.followCountName.split('第');
        const m2 = m1[1] && m1[1].split('次')[0];
        i.push(m2);
      }
    }
  });
  state.tipsIndex = i.join();
  state.tipsShow = i.length > 0;
}

const editMajorFollowEventInfo = () => {
  const record = _this.voList.getSelectedRow();
  if (record.isLatest !== 'Y') {
    _this.$Message.error('只可对最新的数据发起维护');
    return;
  }
  _this.$openModal(<FollowEventDetail followId={record.followId} />, {
    title: "修改跟踪事项",
    defaultButton: true,
    onOk: (modal, component) => {
      component.saveData((err, values) => {
        if (err) {
          Message.error("修改跟踪事项失败");
          return;
        }
        modal.close();
        _this.followvoList.refresh();
      });
    },
  });
}

const majorEventDetailRef = ref({});

const saveMajorEventDetail = () => {
  return majorEventDetailRef && majorEventDetailRef.value && majorEventDetailRef.value.majorInfoSave();
}

const render = () => {
  return (
    <div>
      <Fieldset legend='基本信息'>
        <DetailInfo
          dataFormId="major-MajorEventBaseInfo"
          formReady={baseInfoFormReady}
          dataReady={baseInfoDataReady}
          params={{ majorTaskId: state.params.majorTaskId,followId:pageparam.ObjectId }}
          saveMessageEnable={false}
          contextPath={'after'}
        />
        <Tabs defaultActiveKey="1" class="snapTabs">
          <TabPane tab="重大事项信息" key="1">
            <MajorEventDetail param={{ custId: state.params.custId, taskId: state.params.majorTaskId, readOnly: state.params.eventDetail }} ref={majorEventDetailRef} />
          </TabPane>
          <TabPane tab="存续项目" key="2">
            <ExistProjectList param={{ custId: state.params.custId, taskId: state.params.majorTaskId, readOnly: state.params.readOnly }} />
          </TabPane>
        </Tabs>
      </Fieldset>
      {state.params.showOpinionInfo ?
        <Fieldset legend='舆情信息'>
          <DataTable
            dataFormId="major-OpinionList"
            formReady={opinionListFormReady}
            dataReady={opinionListDataReady}
            params={{ majorTaskId: state.params.majorTaskId , opinionMoniIdList:pageparam.opinionMoniIdList ? pageparam.opinionMoniIdList : [],followId:pageparam.ObjectId }}
            saveMessageEnable={false}
            contextPath={'after'}
          />
        </Fieldset> : undefined
      }
      {!state.params.showFollowInfo ?
        <Fieldset legend='跟踪事项信息'>
          <div class="majorEventInfo-tips" style={{ display: state.tipsShow ? 'block' : 'none', left: '240px' }}>【第{state.tipsIndex}次跟进】中计划跟进时间间隔超一个月，请关注！</div>
          <DataTable
            dataFormId="major-FollowEventList"
            hiddenSerial={true}
            formReady={followFormReady}
            dataReady={followDataReady}
            params={{ majorTaskId: state.params.majorTaskId ,followId:pageparam.ObjectId}}
            saveMessageEnable={false}
            readOnly={state.params.eventDetail}
            contextPath={'after'}
          />
        </Fieldset>
        :
        undefined
      }
    </div>
  )
}

defineExpose({
  getComment,
  saveMajorEventDetail
});
</script>

<style lang="less">
.majorEventInfo-tips {
  position: absolute;
  left: 240px;
  top: 50px;
  color: red;
  z-index: 99;
}
</style>
