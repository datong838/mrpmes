
void FUN_007c00a0(undefined4 param_1)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  int *in_FS_OFFSET;
  int iStack_2c;
  undefined1 *puStack_28;
  undefined1 *puStack_24;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 local_8;
  
  puStack_24 = &stack0xfffffffc;
  local_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  local_18 = 0;
  local_1c = 0;
  puStack_28 = &LAB_007c016e;
  iStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_2c;
  uVar2 = FUN_0046a8f4(PTR_PTR_007af114,1,param_1);
  *(undefined4 *)PTR_DAT_00a7de8c = uVar2;
  FUN_0046b72c(*(undefined4 *)PTR_DAT_00a7de8c,0);
  FUN_0040492c(&local_8,
               "select pubygxx.ygxm,pubygxx.ygdm,pubbmxx.bmmc,pubygxx.bmdm from ( pubygxx left join pubbmxx on pubygxx.bmdm=pubbmxx.bmdm) order by pubygxx.bmdm,pubygxx.ygdm"
              );
  FUN_00405134(&local_1c,local_8);
  FUN_0093da20(*(undefined4 *)PTR_DAT_00a7df00,local_1c,1);
  FUN_004efe48(*(undefined4 *)(*(int *)PTR_DAT_00a7de8c + 0x308),&local_18);
  FUN_00451ab8(*(undefined4 *)(*(int *)PTR_DAT_00a7de8c + 0x304),&LAB_007c022c);
  (**(code **)(**(int **)PTR_DAT_00a7de8c + 0xe8))();
  puVar1 = puStack_28;
  *in_FS_OFFSET = (int)&local_18;
  puStack_28 = &LAB_007c0175;
  iStack_2c = 0x7c015d;
  FUN_00404fb0(&local_1c,&local_18,puVar1);
  iStack_2c = 0x7c0165;
  FUN_00405b6c(&local_18);
  iStack_2c = 0x7c016d;
  FUN_00404894(&local_8);
  return;
}

