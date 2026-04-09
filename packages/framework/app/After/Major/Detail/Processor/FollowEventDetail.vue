<template>
  <component :is="render"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from '@amix/components';
import dayjs from 'dayjs';

const _this = getCurrentInstance().proxy;

const props = defineProps(['followId', 'readOnly']);

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  voInfo.setValue('followId', props.followId);
  // 是否继续跟进
  _this.voInfo.setItemOnChange('continueFollow', (value) => continueFollowChange(value));
  // 计划跟进时间
  _this.voInfo.setItemTemplate('followUpTimePlan', (text, record, i) => {
    return (
      <DatePicker
        disabledDate={disabledDateFunc}
        value={text}
        onChange={(value) => {
          // 本次跟进时间
          const followTimeV = _this.voInfo.getValue('followTime');
          if (followTimeV) {
            // 本次跟进时间的最后一天
            const lastDayOffollowTime = dayjs(followTimeV).endOf('month');
            // 获取本次跟进时间下个月的最后一天
            const lastDayOfNextMonth = lastDayOffollowTime.add(1, 'month').endOf('month');
            const d1 = lastDayOfNextMonth.valueOf();
            const d2 = dayjs(value).valueOf();
            if (d1 < d2) _this.$Message.error('跟进时间间隔超一个月，请确认！');
          }
        }}
      />
    )
  });
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  voInfo.setValue('followId', props.followId);
  continueFollowChange(_this.voInfo.getValue('continueFollow'))
}

const disabledDateFunc = (current) => {
  // 本次跟进时间
  const followTimeV = _this.voInfo.getValue('followTime');
  const datastamp = current.toDate(); // 当前日期
  if (followTimeV) {
    const d1 = dayjs(followTimeV).valueOf();
    const d2 = dayjs().endOf('day').valueOf();
    const start = d1 > d2 ? d1 : d2;
    if (datastamp > start) return false // 可选
  }
  return true // 不可选
}

const saveData = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values);
  });
}

const continueFollowChange = (value) => {
  if (value && value === 'Y') {
    _this.voInfo.setItemVisible('followUpTimePlan', true);
    _this.voInfo.setItemRequired('followUpTimePlan', true);
    _this.voInfo.setItemVisible('followUpPlan', true);
  } else {
    _this.voInfo.setItemVisible('followUpTimePlan', false);
    _this.voInfo.setItemRequired('followUpTimePlan', false);
    _this.voInfo.setItemVisible('followUpPlan', false);
    _this.voInfo.setValue('followUpTimePlan', null);
    _this.voInfo.setValue('followUpPlan', null);
  }
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="major-FollowEventDetail"
      formReady={formReady}
      dataReady={dataReady}
      disabledContainer={true}
      params={{ followId: props.followId }}
      contextPath={'after'}
      reading={props.readOnly}
    />
  );
}
defineExpose({
  saveData
})
</script>
