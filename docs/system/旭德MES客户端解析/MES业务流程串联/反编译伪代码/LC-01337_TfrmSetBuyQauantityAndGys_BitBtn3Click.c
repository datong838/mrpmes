
void BitBtn3Click(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  undefined *puVar3;
  int iStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  puStack_24 = &UNK_0082842c;
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  puVar3 = &UNK_00828440;
  puVar2 = &uStack_14;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,&uStack_c,puVar2,&uStack_10);
  if (cVar1 != '\0') {
    FUN_004095b4(uStack_8,&uStack_18);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x308),uStack_18);
    FUN_004048e8(param_1 + 0x32c,uStack_c);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&uStack_18,5,puVar3,&UNK_00828433);
  return;
}

