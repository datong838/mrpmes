
void BitBtn1Click(int param_1)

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
  puStack_18 = &UNK_007c0093;
  puStack_1c = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_1c;
  cVar2 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,&uStack_8,&uStack_c);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x374),uStack_c);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x39c),uStack_8);
  }
  puVar1 = puStack_18;
  *in_FS_OFFSET = 1;
  puStack_18 = &UNK_007c009a;
  puStack_1c = &UNK_007c0092;
  FUN_004048b8(&uStack_c,2,puVar1);
  return;
}

