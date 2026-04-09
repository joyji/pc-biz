<template>
  <component :is="renderExpandedRow"/>
</template>
<script lang='jsx' setup>
import {DatePicker, Input, Select, Table} from 'ant-design-vue';

const {TextArea} = Input;
const {Option} = Select;
const renderContent = ({text, record, index}) => {
  const obj = {
    children: text,
    props: {},
  };
  if (record.creditId === '备注') {
    obj.props.colSpan = 0;
  } else if (record.creditId === '批复日期') {
    obj.props.colSpan = 0;
  } else if (record.creditId === '会议结论') {
    obj.props.colSpan = 0;
  } else if (record.creditId === '结论详情') {
    obj.props.colSpan = 0;
  }
  return obj;
};
const props = defineProps({
  data: {
    type: Object,
  },
  saveData: {
    type: Function
  }

})
const state = reactive({
  columns: [
    {
      title: '授信编号', dataIndex: 'creditId', key: 'creditId',
      customRender: ({text}) => <div>{text}</div>
    },
    {
      title: '批复通知书', dataIndex: 'approvalNote', key: 'approvalNote',
      customRender: ({text, record, index}) => {
        if (record.creditId === '备注') {
          return {
            children: <TextArea defaultValue={record.note} placeholder='请输入' autosize={true}
                                onChange={(record) => noteChange(record)}/>,
            props: {
              colSpan: state.columns.length - 1
            }
          }
        } else if (record.creditId === '批复日期') {
          return {
            children: <DatePicker placeholder="Select month"
                                  onChange={(e, dataString, record) => approvalDateChange(dataString, record)}/>,
            props: {
              colSpan: state.columns.length - 1
            }
          }
        } else if (record.creditId === '会议结论') {
          return {
            children:
                <Select style={{width: '100%'}} onChange={(value) => conclusionMeetingChange(value, record)}>
                  {record.value.map((item) => {
                    return <Option value={item} key={Math.uuid()}>{item}</Option>
                  })}
                </Select>,
            props: {
              colSpan: state.columns.length - 1
            }
          }
        } else if (record.creditId === '结论详情') {
          return {
            children: <TextArea defaultValue={record.conclusionDetail} placeholder='请输入' autosize={true}
                                onChange={(record) => conclusionDetailChange(record)}/>,
            props: {
              colSpan: state.columns.length - 1
            }
          }
        } else {
          return {
            children: <div>{text}</div>
          }
        }
      }
    },
    {title: '授信信息', dataIndex: 'creditInfo', key: 'creditInfo', customRender: renderContent},
    {title: '会议结论意见', dataIndex: 'conclusion', key: 'conclusion', customRender: renderContent},
    {title: '委员1意见', dataIndex: 'memberView1', key: 'memberView1', customRender: renderContent},
    {title: '委员2意见', dataIndex: 'memberView2', key: 'memberView2', customRender: renderContent},
    {title: '委员3意见', dataIndex: 'memberView3', key: 'memberView3', customRender: renderContent},
  ]
})
const noteChange = (e, row) => {
  const result = props.data.result;
  result.map((item) => {
    if (item.creditId === '备注') {
      item.note = e.target.value
    }
  })
  props.saveData(props.data.creditId, result)
}

const approvalDateChange = (value, row) => {
  const result = props.data.result;
  result.map((item) => {
    if (item.creditId === '批复日期') {
      item.approvalDate = value
    }
  })
  props.saveData(props.data.creditId, result)
}
const conclusionMeetingChange = (value, row) => {
  const result = props.data.result;
  result.map((item) => {
    if (item.creditId === '会议结论') {
      item.conclusionMeeting = value
    }
  })
  props.saveData(props.data.creditId, result)
}
const conclusionDetailChange = (e, row) => {
  const result = props.data.result;
  result.map((item) => {
    if (item.creditId === '结论详情') {
      item.conclusionDetail = e.target.value
    }
  })
  props.saveData(props.data.creditId, result)
}
const renderExpandedRow = () => {
  console.log(props.data, 333);
  return (
      <div>
        <Table
            columns={state.columns}
            dataSource={props.data.result}
            pagination={false}
            bordered={true}
        />
      </div>
  );
}
</script>
