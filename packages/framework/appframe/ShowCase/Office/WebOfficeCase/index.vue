<!--
 * @Author: xhan4
 * @Date: 22022-04-06 17:47:09
 * @LastEditTime: 2023-12-07 18:53:36
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:OFFICE使用案例
-->
<template>
  <component :is="_renderWebOffieCase"/>
</template>
<script lang="jsx" setup>
import {Button, Fieldset, Iframe, weboffice} from "@amix/components"
import ntkoBrowser from './ntko-background-min'


let _this  = getCurrentInstance().proxy

/**
 * langData.base.appframe.showCase.changeButtonToLoadingState，1秒之后复原
 */
onMounted(() => {
  _this.ntkoEle = document.getElementById('ntko')
})

const clickExec = () => {

}

const checkInstall = () => {
  window.location.href = _this.$rest.getRequestURL('/office/pageoffice/static/posetup.exe')
  // weboffice.openInstall();
  //        window.POBrowser.openWindowModeless('about:blank','width=1200px;height=800px;');
  // window.POBrowser.openWindowModeless('http://192.168.64.74:8080/amix/showcase/pageoffice/C10WordViewTooSimple?opener=杨小安','width=1200px;height=800px;');
}
const officeOpen = (url, style) => {
  // http://127.0.0.1:8080/amix/showcase/pageoffice/word
  /// amix/showcase/pageoffice/word1
  // POBrowser.openWindowModeless('http://127.0.0.1:8080/amix/showcase/pageoffice/word', 'width=1200px;height=800px;');
  // weboffice.open('/showcase/pageoffice/word', 'width=1200px;height=800px;');
  // weboffice.open('/showcase/pageoffice/word');
  // http://127.0.0.1:8080/amix/showcase/pageoffice/word
  // PageOffice://|http://_REPLACE_|||
  // window.open('pageoffice://|http://127.0.0.1:8080/amix/showcase/pageoffice/word||DlELURlHBUwPQnNAdzV7QX9DCjEINHoyfTcKQ3k0CkF7NnhAe0R5NwoudzkmYyNjI2ArcHNkF2o5Y3E=|','_self');
  // window.open('PageOffice://|http://127.0.0.1:8080/amix/showcase/pageoffice/word|||','_self');
  const openURL = _this.$rest.getRequestURL(url)
  weboffice.open(openURL, style)
}

const ntkoOpen = (url) => {
  const openURL = _this.$rest.getRequestURL(url)
  ntkoBrowser.openWindow(openURL)
}

const pdfOpen = (title, url, param) => {
  // 'ShowCase/Office/PDFViewerCase'
  _this.$flexTabs.open(title, url, param)
}

const _renderWebOffieCase = () => {
  return (
      <div>
        <Row gutter={10}>
          <Col span={18}>
            <div class={'flex-container'}>
              <div class={'flex-item'}>
                <Fieldset legend={langData.base.appframe.showCase.simpleUsage}>
                  <ul>
                    <li><a
                        onClick={() => officeOpen(`/showcase/pageoffice/C10WordViewTooSimple?opener=${langData.base.appframe.showCase.allen}`)}>{langData.base.appframe.showCase.easyToCheck}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C10WordViewTooSimpleReadOnly', 'width=1200px;height=800px;')}>{langData.base.appframe.showCase.easyToCheckReadOnly}</a>
                    </li>

                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C11WordToolBar')}>{langData.base.appframe.showCase.toolbarICONS}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C13WordEditAndSave')}>{langData.base.appframe.showCase.editAndSave}</a>
                    </li>

                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C14ServerMakeWaterMark')}>{langData.base.appframe.showCase.playWatermark}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C13WordLocalSaveAndOpen')}>{langData.base.appframe.showCase.openOrSaveALocal}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C15ApachePOIWord')}>{langData.base.appframe.showCase.openBy}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen(`/showcase/pageoffice/C16Blank?banner=${langData.base.appframe.showCase.parameterValue}`)}>{langData.base.appframe.showCase.usePlugInOpenIE}</a>
                    </li>
                    <li><a
                        onClick={() => ntkoOpen('/showcase/ntko/NtkoC10WordViewTooSimpleReadOnly')}>{langData.base.appframe.showCase.ntkoEasyToCheckReadOnly}</a>
                    </li>
                    <li><a
                        onClick={() => ntkoOpen('/showcase/ntko/NtkoC13OpenLocal')}>{langData.base.appframe.showCase.openOrSaveALocal}</a>
                    </li>
                    <li><a
                        onClick={() => ntkoOpen('/showcase/ntko/NtkoC13WordEditAndSave')}>{langData.base.appframe.showCase.editAndSave}</a>
                    </li>
                    <li><a
                        onClick={() => ntkoOpen('/showcase/ntko/NtkoD20TextWaterMark')}>{langData.base.appframe.showCase.playWatermark}</a>
                    </li>
                    <li><a
                        onClick={() => ntkoOpen('/showcase/ntko/NtkoTwoWord')}>{langData.base.appframe.showCase.openTwoDocuments}</a>
                    </li>
                  </ul>
                </Fieldset>
              </div>
              <div class={'flex-item'}>
                <Fieldset legend={langData.base.appframe.showCase.dataIntegration}>
                  <ul>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C20WordFillTooSimple')}>{langData.base.appframe.showCase.simpleDataFill}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C23WordViewTooSimpleTpl')}>{langData.base.appframe.showCase.dataAutomaticallyPopulated}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C26WordFillAndDataFetch')}>{langData.base.appframe.showCase.editorSep}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C27WordMergeMain')}>{langData.base.appframe.showCase.multipleDocumentsTogether}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C28TaoHong')}>{langData.base.appframe.showCase.fileOver}</a>
                    </li>
                    <li><a
                        onClick={() => pdfOpen(langData.base.appframe.showCase.display, 'ShowCase/Office/PDFViewerCase', {url: _this.$rest.getRequestURL('/showcase/pageoffice/C28ServerTaoHong')})}>{langData.base.appframe.showCase.fileOver}</a>
                    </li>
                  </ul>
                </Fieldset>
              </div>
              <div class={'flex-item'}>
                <Fieldset legend={langData.base.appframe.showCase.importAndContrast}>
                  <ul>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C30WordCompare')}>{langData.base.appframe.showCase.fileCompare}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C40WordImport')}>{langData.base.appframe.showCase.importOffline}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C60ExcelEditAndSave')}>{langData.base.appframe.showCase.openAndEdit}</a>
                    </li>
                  </ul>
                </Fieldset>
              </div>
              <div class={'flex-item'}>
                <Fieldset legend={langData.base.appframe.showCase.auditAndFairCopy}>
                  <ul>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C50RevisionModelEdit')}>{langData.base.appframe.showCase.revisedModelF}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C50RevisionModelEdit1')}>{langData.base.appframe.showCase.revisedModelS}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C51Finalise')}>{langData.base.appframe.showCase.fairCopyFinalized}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C56WordTwoDocs')}>{langData.base.appframe.showCase.openTwoDocumentsAtTheSameTime}</a>
                    </li>
                    <li><a
                        onClick={() => officeOpen('/showcase/pageoffice/C56WordTwoDocsInIframe')}>{langData.base.appframe.showCase.openTwoDocumentsAtTheSameTime}</a>
                    </li>
                    {/* <li><a
                                            onClick={() => officeOpen('/showcase/pageoffice/C50DocCommentOnly')}>{langData.base.appframe.showCase.docCommentOnly}</a>
                                        </li> */}
                  </ul>
                </Fieldset>
              </div>
              <div class={'flex-item'}>
                <Fieldset legend="PDF">
                  <ul>
                    <li><a
                        onClick={() => pdfOpen(langData.base.appframe.showCase.display, 'ShowCase/Office/PDFViewerCase', {url: _this.$rest.getRequestURL('/showcase/pageoffice/show/CASE-D61.pdf')})}>{langData.base.appframe.showCase.directlyOpen}</a>
                    </li>
                    <li><a
                        onClick={() => pdfOpen(langData.base.appframe.showCase.display, 'ShowCase/Office/PDFViewerCase', {url: _this.$rest.getRequestURL('/showcase/pageoffice/showWord2PDF')})}> {langData.base.appframe.showCase.inRealTimeTo}</a>
                    </li>
                    <li><a
                        onClick={() => pdfOpen(langData.base.appframe.showCase.display, 'ShowCase/Office/PDFViewerCase', {url: _this.$rest.getRequestURL('/showcase/pageoffice/showWord2PDFWithWaterMark')})}>{langData.base.appframe.showCase.inRealTimeTo + langData.base.appframe.showCase.watermarking}</a>
                    </li>
                  </ul>
                </Fieldset>
              </div>
            </div>
          </Col>
          <Col span={6}>
            <div style={{padding: '10px'}}>
              <Button onClick={() => checkInstall()} icon={'Icon-Btn-Download-4'}
                      type={'warning'}>{langData.base.appframe.showCase.downloadControl}</Button>
            </div>
            <Iframe url={'/office/pageoffice/static/poserver.zz'}/>
          </Col>
        </Row>
        <div id='ntko'></div>
      </div>
  )
}
</script>
<style lang="less">
@import url('./style/index.css');
</style>
