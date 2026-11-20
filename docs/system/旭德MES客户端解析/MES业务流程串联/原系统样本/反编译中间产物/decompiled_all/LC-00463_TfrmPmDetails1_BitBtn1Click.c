
void BitBtn1Click(undefined4 param_1)

{
  undefined *puVar1;
  undefined4 uVar2;
  int *in_FS_OFFSET;
  undefined *puStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_24 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  puStack_28 = &UNK_006edf54;
  puStack_2c = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_2c;
  FUN_004becd8(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x5fc));
  FUN_0040492c(&uStack_8,
               " select distinct b.ygxm,b.ygdm,b.bmdm,c.bmmc  from pubkhxx a,pubygxx b,pubbmxx c  where a.xsy = b.ygdm and b.bmdm = c.bmdm  "
              );
  uVar2 = FUN_0046a8f4(PTR_PTR_007af114,1,param_1);
  *(undefined4 *)PTR_DAT_00a7de8c = uVar2;
  FUN_00405134(&uStack_1c,uStack_8);
  FUN_0093da20(*(undefined4 *)PTR_DAT_00a7df00,uStack_1c,1);
  FUN_004efe48(*(undefined4 *)(*(int *)PTR_DAT_00a7de8c + 0x308),&uStack_18);
  FUN_0046b72c(*(undefined4 *)PTR_DAT_00a7de8c,0);
  FUN_00451ab8(*(undefined4 *)(*(int *)PTR_DAT_00a7de8c + 0x304),&UNK_006edff0);
  (**(code **)(**(int **)PTR_DAT_00a7de8c + 0xe8))();
  puVar1 = puStack_28;
  *in_FS_OFFSET = (int)&uStack_18;
  puStack_28 = &UNK_006edf5b;
  puStack_2c = &UNK_006edf43;
  FUN_00404fb0(&uStack_1c,&uStack_18,puVar1);
  puStack_2c = &UNK_006edf4b;
  FUN_00405b6c(&uStack_18);
  puStack_2c = &UNK_006edf53;
  FUN_00404894(&uStack_8);
  return;
}

