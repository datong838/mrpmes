
void BitBtn1Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined *puStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_00a018f5;
  puStack_18 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_18;
  cVar2 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,param_1 + 0x364,&uStack_8);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x328),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x324) + 200))(*(int **)(param_1 + 0x324),1);
  }
  puVar1 = puStack_14;
  *in_FS_OFFSET = 1;
  puStack_14 = &UNK_00a018fc;
  puStack_18 = &UNK_00a018f4;
  FUN_00404894(&uStack_8,1,puVar1);
  return;
}

