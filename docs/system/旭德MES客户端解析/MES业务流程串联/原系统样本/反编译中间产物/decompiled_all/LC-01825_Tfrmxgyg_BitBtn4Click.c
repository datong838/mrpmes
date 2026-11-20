
void BitBtn4Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined *puStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_18 = &UNK_0089dcb3;
  puStack_1c = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_1c;
  cVar2 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,&uStack_8,&uStack_c);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x454),uStack_c);
    FUN_004048e8(param_1 + 0x4bc,uStack_8);
  }
  puVar1 = puStack_18;
  *in_FS_OFFSET = 1;
  puStack_18 = &UNK_0089dcba;
  puStack_1c = &UNK_0089dcb2;
  FUN_004048b8(&uStack_c,2,puVar1);
  return;
}

