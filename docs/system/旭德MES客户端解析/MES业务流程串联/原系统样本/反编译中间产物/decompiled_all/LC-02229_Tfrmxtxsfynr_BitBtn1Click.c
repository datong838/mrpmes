
void BitBtn1Click(undefined4 param_1)

{
  undefined4 uVar1;
  int *in_FS_OFFSET;
  char *pcVar2;
  undefined4 uVar3;
  char *pcVar4;
  int iStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_28 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  puStack_2c = &UNK_006e66b1;
  iStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_30;
  FUN_004becd8(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x5fc));
  pcVar4 = 
  "select distinct pubkhxx.xsy as ygdm,pubygxx.ygxm,pubbmxx.bmmc,pubygxx.bmdm from (( pubkhxx left join  pubygxx  on pubkhxx.xsy=pubygxx.ygdm )left join pubbmxx on pubygxx.bmdm=pubbmxx.bmdm) where len(rtrim(isnull(pubkhxx.xsy,"
  ;
  FUN_004096bc(0,&uStack_c);
  pcVar2 = ")))>0 order by pubygxx.bmdm,pubygxx.ygdm";
  uVar3 = uStack_c;
  FUN_00404c0c(&uStack_8,3);
  uVar1 = FUN_0046a8f4(PTR_PTR_007af114,1,param_1,pcVar2,uVar3,pcVar4);
  *(undefined4 *)PTR_DAT_00a7de8c = uVar1;
  FUN_00405134(&uStack_20,uStack_8);
  FUN_0093da20(*(undefined4 *)PTR_DAT_00a7df00,uStack_20,1);
  FUN_004efe48(*(undefined4 *)(*(int *)PTR_DAT_00a7de8c + 0x308),&uStack_1c);
  FUN_0046b72c(*(undefined4 *)PTR_DAT_00a7de8c,0);
  FUN_00451ab8(*(undefined4 *)(*(int *)PTR_DAT_00a7de8c + 0x304),"other_fee_seller");
  (**(code **)(**(int **)PTR_DAT_00a7de8c + 0xe8))();
  *in_FS_OFFSET = (int)&uStack_1c;
  FUN_00404fb0(&uStack_20,&uStack_1c,uVar3,&UNK_006e66b8);
  FUN_00405b6c(&uStack_1c);
  FUN_004048b8(&uStack_c,2);
  return;
}

