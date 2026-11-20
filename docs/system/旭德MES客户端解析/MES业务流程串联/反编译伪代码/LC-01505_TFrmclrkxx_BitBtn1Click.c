
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn1Click(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *in_stack_ffffffc8;
  undefined *puVar2;
  int iStack_2c;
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
  puStack_28 = &UNK_0087a094;
  iStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_2c;
  if (*(char *)(param_1 + 0x420) == '\0') {
    puVar2 = &UNK_0087a0e0;
    in_stack_ffffffc8 = &uStack_10;
    cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,&uStack_14,in_stack_ffffffc8,
                         &uStack_c);
    if (cVar1 != '\0') {
      FUN_004095b4(uStack_8,&uStack_18);
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x3c8),uStack_18);
      FUN_004095b4(uStack_14,&uStack_1c);
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x32c),uStack_1c);
    }
  }
  else {
    puVar2 = (undefined *)0x0;
    puStack_24 = &stack0xfffffffc;
    FUN_0044ab1c(&UNK_0087a0ac,0,_UNK_0087a0a0,0);
  }
  *in_FS_OFFSET = (int)in_stack_ffffffc8;
  FUN_004048b8(&uStack_1c,6,puVar2,&UNK_0087a09b);
  return;
}

