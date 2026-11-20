
void BitBtn3Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined *puStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_005ce575;
  puStack_20 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_20;
  cVar2 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,&uStack_8,&uStack_c);
  if (cVar2 != '\0') {
    FUN_004048e8(param_1 + 1000,uStack_8);
    FUN_004095b4(uStack_c,&uStack_10);
    FUN_00451ab8(*(undefined4 *)(DAT_00a8019c + 0x398),uStack_10);
  }
  puVar1 = puStack_1c;
  *in_FS_OFFSET = 1;
  puStack_1c = &UNK_005ce57c;
  puStack_20 = &UNK_005ce574;
  FUN_004048b8(&uStack_10,3,puVar1);
  return;
}

