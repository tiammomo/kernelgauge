import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
test('KernelGauge 切换迭代次数并导出实测结果，刷新后清空本页结果',async({page})=>{
  await page.goto('/')
  await expect(page.getByRole('heading',{name:'设备与性能'})).toBeVisible()
  const status=await page.request.get('/accelerator/status',{headers:{'X-Desk-Lab':'1'}}).then(r=>r.json())
  if(!status.ready){
    await expect(page.getByRole('alert')).toContainText('setup:compute')
    return
  }
  await page.getByRole('button',{name:'CPU',exact:true}).click()
  const run=page.getByRole('button',{name:'运行基准测试'})
  await run.click()
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await page.getByRole('button',{name:'1 次',exact:true}).click()
  await run.click()
  await expect(page.locator('tbody tr')).toHaveCount(2)
  const file=page.waitForEvent('download')
  await page.getByRole('button',{name:'导出',exact:true}).click()
  const data=JSON.parse(await readFile(await (await file).path(),'utf8'))
  expect(data.results.map(run=>run.steps)).toEqual([1,32])
  expect((await file).suggestedFilename()).toMatch(/^kernelgauge-\d+.json$/)
  await page.getByRole('button',{name:/计算队列/}).click()
  await expect(page.locator('tbody')).toContainText('KernelGauge')
  await page.reload()
  await expect(page.getByRole('heading',{name:'设备与性能'})).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(0)
})
