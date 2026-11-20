
void BitBtn5Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar4;
  undefined4 uVar5;
  undefined *puStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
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
  puStack_28 = &UNK_006a12f2;
  puStack_2c = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_2c;
  uVar5 = 0;
  cVar2 = FUN_0084c7c0(*(undefined4 *)PTR_DAT_00a7e1fc,&uStack_8,&uStack_c,0,&uStack_10);
  uVar4 = cVar2 == '\0';
  if (!(bool)uVar4) {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x390),uStack_c);
    FUN_004048e8(param_1 + 0x488,uStack_8);
    FUN_004048e8(param_1 + 0x490,uStack_10);
    FUN_00404c90(*(undefined4 *)(param_1 + 0x48c),*(undefined4 *)(param_1 + 0x488));
    if ((bool)uVar4) {
      iVar3 = *(int *)(param_1 + 0x498) + 0x10;
      uVar4 = iVar3 == 0;
      FUN_0051c9b8(*(int *)(param_1 + 0x324),iVar3,
                   *(undefined4 *)(*(int *)(param_1 + 0x324) + 0x22c),&uStack_18);
      FUN_004095b4(uStack_18,&uStack_14);
      FUN_00404c90(uStack_14,&UNK_006a1308);
      if ((bool)uVar4) {
        FUN_0051a49c(*(undefined4 *)(param_1 + 0x324),*(int *)(param_1 + 0x498) + 0x1a,0x46);
      }
    }
    else {
      FUN_0051a49c(*(undefined4 *)(param_1 + 0x324),*(int *)(param_1 + 0x498) + 0x1a,0xffffffff);
    }
    FUN_0069778c(param_1,uStack_10);
  }
  puVar1 = puStack_2c;
  *in_FS_OFFSET = uVar5;
  puStack_2c = &UNK_006a12f9;
  FUN_004048b8(&uStack_18,5,puVar1);
  return;
}

